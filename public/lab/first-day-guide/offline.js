if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('/lab/first-day-guide/sw.js',{scope:'/lab/first-day-guide'}).catch(()=>{});
