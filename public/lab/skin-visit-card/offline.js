if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('/lab/skin-visit-card/sw.js',{scope:'/lab/skin-visit-card'}).catch(()=>{});
