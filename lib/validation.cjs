function validate(x,now=new Date()){
 if(!x||typeof x!=='object')throw Error('Invalid enquiry');
 const o={};for(const k of ['trip','pickup','drop','date','time','vehicle','name','phone']){if(typeof x[k]!=='string'||!x[k].trim()||x[k].length>120)throw Error('Invalid '+k);o[k]=x[k].trim()}
 if(!['Local','Round trip','Airport','One way','Bus Booking','Air Ticketing','Railway Reservation'].includes(o.trip))throw Error('Invalid trip');
 if(!/^[0-9+() -]{10,16}$/.test(o.phone)||o.phone.replace(/\D/g,'').length<10)throw Error('Invalid phone');
 if(!/^\d{4}-\d{2}-\d{2}$/.test(o.date)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(o.time))throw Error('Invalid date or time');
 const d=new Date(o.date+'T'+o.time+':00+05:30');if(!Number.isFinite(+d)||d<=now)throw Error('Pickup must be in the future');
 if(o.trip==='Round trip'){if(typeof x.returnDate!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(x.returnDate)||x.returnDate<o.date||!Number.isFinite(+new Date(x.returnDate+'T00:00:00+05:30')))throw Error('Invalid return date');o.returnDate=x.returnDate}
 return o;
}
module.exports={validate};
