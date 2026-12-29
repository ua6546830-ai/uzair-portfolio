if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('/lab/pressure-map/sw.js',{scope:'/lab/pressure-map'}).catch(()=>{});
