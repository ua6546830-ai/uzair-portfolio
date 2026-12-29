if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('/lab/heart-talk/sw.js',{scope:'/lab/heart-talk'}).catch(()=>{});
