const pages={'robotics': 'ftc', 'arcaea': 'hands', 'projects': 'projects', 'about': 'about', 'writing': 'writing', 'lingohub': 'lingohub', 'pomelo': 'pomelo', 'rubies': 'rubies', 'compression': 'compression', 'whiteboard': 'whiteboard'};
function route(){const key=location.hash.slice(1);if(Object.hasOwn(pages,key))location.replace(pages[key]+"/")}
route();addEventListener("hashchange",route);