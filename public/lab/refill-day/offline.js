if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('/lab/refill-day/sw.js',{scope:'/lab/refill-day'}).catch(()=>{});
