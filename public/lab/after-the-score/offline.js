if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('/lab/after-the-score/sw.js',{scope:'/lab/after-the-score'}).catch(()=>{});
