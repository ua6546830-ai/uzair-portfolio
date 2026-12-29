if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('/lab/clinic-day-card/sw.js',{scope:'/lab/clinic-day-card'}).catch(()=>{});
