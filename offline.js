import {t} from './i18n.js';

export async function prepareOffline(appVersion, showOfflineStatus){
  const failure=t('unavailable');
  const service=window.navigator?.serviceWorker;
  if(!service) return showOfflineStatus(failure);
  try{
    const registration=await service.register('./sw.js',{updateViaCache:'none'});
    const notifyUpdate=()=>showOfflineStatus(t('updateReady'));
    if(registration.waiting) return notifyUpdate();
    function watchInstallation(){
      const next=registration.installing;
      if(!next) return;
      next.addEventListener('statechange',()=>{
        if(next.state==='redundant' && !registration.active) showOfflineStatus(failure);
        if(next.state==='installed' && registration.active) notifyUpdate();
      });
    }
    registration.addEventListener('updatefound',watchInstallation);
    watchInstallation();
    const active=(await service.ready).active;
    const channel=new MessageChannel();
    const timeout=setTimeout(()=>showOfflineStatus(failure),10000);
    channel.port1.onmessage=({data})=>{
      clearTimeout(timeout);
      channel.port1.close();
      if(registration.waiting) return notifyUpdate();
      showOfflineStatus(data===appVersion?t('offlineReady'):failure);
    };
    active.postMessage('verify',[channel.port2]);
  }catch{showOfflineStatus(failure)}
}
