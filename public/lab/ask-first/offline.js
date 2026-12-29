if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('/lab/ask-first/sw.js',{scope:'/lab/ask-first'}).catch(()=>{});
