if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('/lab/two-quiet-minutes/sw.js',{scope:'/lab/two-quiet-minutes'}).catch(()=>{});
