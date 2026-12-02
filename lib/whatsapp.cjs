const DEFAULT_NUMBER='919415003747';
function whatsappNumber(override){const n=String(override||'').replace(/\D/g,'');return /^[1-9]\d{9,14}$/.test(n)?n:DEFAULT_NUMBER}
function whatsappLink(message='',override){const url='https://wa.me/'+whatsappNumber(override);return message?url+'?text='+encodeURIComponent(message):url}
function formatTime(value){const [h,m]=String(value).split(':').map(Number);return String(h%12||12).padStart(2,'0')+':'+String(m).padStart(2,'0')+' '+(h<12?'AM':'PM')+' IST'}
function formatDate(value){const [y,m,d]=String(value).split('-');return d+'/'+m+'/'+y}
function enquiryMessage(f){return ['*New Travel Enquiry – Lucknow Travels*','','Hello, I would like to request a quote.','', '*Service:* '+(f.service||'Car Rental'),...(f.trip?['*Trip type:* '+f.trip]:[]),'*Pickup / From:* '+f.pickup.trim(),'*Drop / To:* '+f.drop.trim(),'*Travel date:* '+formatDate(f.date),'*Time:* '+formatTime(f.time),...(f.returnDate?['*Return date:* '+formatDate(f.returnDate)]:[]),...(f.vehicle?['*Vehicle:* '+f.vehicle]:[]),...(f.class?['*Class:* '+f.class]:[]),...(f.passengers?['*Passengers:* '+f.passengers]:[]),'','*Name:* '+f.name.trim(),'*Mobile:* '+f.phone.trim(),'','Please confirm availability and total fare.'].join('\n')}
module.exports={whatsappNumber,whatsappLink,enquiryMessage};
