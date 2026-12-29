if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('/lab/proof-page/sw.js',{scope:'/lab/proof-page'}).catch(()=>{});
