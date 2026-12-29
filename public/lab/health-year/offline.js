if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('/lab/health-year/sw.js',{scope:'/lab/health-year'}).catch(()=>{});
