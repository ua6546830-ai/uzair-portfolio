if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('/lab/ward-check/sw.js',{scope:'/lab/ward-check'}).catch(()=>{});
