// تنظیمات ربات‌ها: برای به‌روزرسانی، فقط همین فایل را تغییر دهید
const BOTS={
 coins:['BTCUSDT','ETHUSDT','BNBUSDT','SOLUSDT','XRPUSDT','DOGEUSDT','ADAUSDT','TRXUSDT'],
 names:{BTC:'bitcoin|btc\\b',ETH:'ethereum|ether\\b|eth\\b',BNB:'bnb\\b|binance',SOL:'solana|sol\\b',XRP:'xrp\\b|ripple',DOGE:'dogecoin|doge\\b',ADA:'cardano|ada\\b',TRX:'tron\\b|trx\\b'},
 // خبرها از فید رسمی سایت‌ها؛ rss2json فقط فید را برای مرورگر قابل خواندن می‌کند
 rss:'https://api.rss2json.com/v1/api.json?rss_url=',
 news:[['CoinDesk','https://www.coindesk.com/arc/outboundfeeds/rss/?outputType=xml'],['Cointelegraph','https://cointelegraph.com/rss']],
 // وزن اهمیت خبر
 impact:{'\\bfed\\b|fomc|interest rate|inflation|\\bcpi\\b':4,'\\bsec\\b|regulat|\\blaw\\b|\\bbill\\b|\\bbans?\\b|banned|banning':4,'\\betf':4,'hack(s|ed|er|ers|ing)?\\b|exploit|stolen|breach':4,'binance|coinbase|tether|usdt|stablecoin':3,'bankrupt|insolven|liquidat|lawsuit|charges':3,'bitcoin|\\bbtc\\b|ethereum|\\beth\\b':2,'treasury|institution|blackrock|reserve':2,'listing|delist|upgrade|halving':2},
 up:'approv|adopt|inflow|rate cut|surge|rall(y|ies)|record high|partnership|\\bbuys?\\b|soar|gains?\\b|launch',
 down:'hack(s|ed|er|ers|ing)?\\b|exploit|stolen|\\bbans?\\b|lawsuit|crash|outflow|rate hike|liquidat|fraud|plunge|drops?\\b|falls?\\b|fell\\b|bankrupt|delist|reject'
};
