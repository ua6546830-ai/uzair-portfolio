if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('/lab/food-answers/sw.js',{scope:'/lab/food-answers'}).catch(()=>{});
