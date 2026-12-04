function() {
  var environment = {{DYANE - Environment}};
  var ga4 = {{DYANE - GA4 ID}};
  var meta = {{DYANE - Meta ID}};
  var clarity = {{DYANE - Clarity ID}};
  var official = ga4 === 'G-PWMTG11R5L' && meta === '1029199399507354' && clarity === 'zngtwckw59';
  if (environment === 'production') return official;
  return environment === 'test' && /^G-[A-Z0-9]+$/.test(ga4 || '') && /^\d+$/.test(meta || '')
    && /^[a-z0-9]+$/.test(clarity || '') && ga4 !== 'G-PWMTG11R5L'
    && meta !== '1029199399507354' && clarity !== 'zngtwckw59';
}
