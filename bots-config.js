// تنظیمات ربات‌ها: برای به‌روزرسانی، فقط همین فایل را تغییر دهید
const BOTS={
 leagues:[['eng.1','انگلستان'],['esp.1','اسپانیا'],['ita.1','ایتالیا'],['ger.1','آلمان'],['fra.1','فرانسه'],['uefa.champions','لیگ قهرمانان']],
 homeBoost:1.12, days:10,
 coins:['BTCUSDT','ETHUSDT','BNBUSDT','SOLUSDT'],
 // خبرها از فید رسمی سایت‌ها؛ rss2json فقط فید را برای مرورگر قابل خواندن می‌کند
 rss:'https://api.rss2json.com/v1/api.json?rss_url=',
 news:[['CoinDesk','https://www.coindesk.com/arc/outboundfeeds/rss/?outputType=xml'],['Cointelegraph','https://cointelegraph.com/rss']],
 // وزن اهمیت خبر
 impact:{'\\bfed\\b|fomc|interest rate|inflation|\\bcpi\\b':4,'\\bsec\\b|regulat|\\blaw\\b|\\bbill\\b|\\bban':4,'\\betf':4,'hack|exploit|stolen|breach':4,'binance|coinbase|tether|usdt|stablecoin':3,'bankrupt|insolven|liquidat|lawsuit|charges':3,'bitcoin|\\bbtc\\b|ethereum|\\beth\\b':2,'treasury|institution|blackrock|reserve':2,'listing|delist|upgrade|halving':2},
 up:'approv|adopt|inflow|rate cut|surge|rall(y|ies)|record high|partnership|\\bbuys?\\b|soar|gain|launch',
 down:'hack|exploit|stolen|\\bbans?\\b|lawsuit|crash|outflow|rate hike|liquidat|fraud|plunge|drop|fall|bankrupt|delist|reject'
};
