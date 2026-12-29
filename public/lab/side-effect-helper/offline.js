if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('/lab/side-effect-helper/sw.js',{scope:'/lab/side-effect-helper'}).catch(()=>{});
