if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('/lab/camp-callback/sw.js',{scope:'/lab/camp-callback'}).catch(()=>{});
