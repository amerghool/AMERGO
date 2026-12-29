// One voice profile per visual learning role; the three main named characters use male voices.
const profiles=[
 {ar:'abdullah',en:'daniel',rate:'+3%',pitch:'+5Hz',azurePitch:'+5%'},
 {ar:'aisha',en:'autumn',rate:'-2%',pitch:'-2Hz',azurePitch:'-2%'},
 {ar:'sultan',en:'austin',rate:'-7%',pitch:'-8Hz',azurePitch:'-7%'},
 {ar:'fahad',en:'troy',rate:'+8%',pitch:'+12Hz',azurePitch:'+10%'},
 {ar:'lulwa',en:'diana',rate:'+12%',pitch:'+17Hz',azurePitch:'+13%'},
 {ar:'noura',en:'hannah',rate:'-4%',pitch:'-4Hz',azurePitch:'-4%'},
];
const neutral={ar:'fahad',en:'troy',rate:'+0%',pitch:'+0Hz',azurePitch:'+0%'};
export function voiceProfile(pal){return Number.isInteger(pal)&&pal>=0&&pal<profiles.length?profiles[pal]:neutral}
