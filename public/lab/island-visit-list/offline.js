if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('/lab/island-visit-list/sw.js',{scope:'/lab/island-visit-list'}).catch(()=>{});
