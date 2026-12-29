if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('/lab/approved-shelf/sw.js',{scope:'/lab/approved-shelf'}).catch(()=>{});
