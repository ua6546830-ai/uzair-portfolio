if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('/lab/headache-diary/sw.js',{scope:'/lab/headache-diary'}).catch(()=>{});
