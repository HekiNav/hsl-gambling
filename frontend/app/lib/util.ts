export function dateStringtoEpoch(date: string) {
    return new Date(date).getTime()
}
export const lerp = (start: number, end: number, t: number) => start + (end - start) * t
export const invLerp = (start: number, end: number, value: number) => (value - start) / (end - start)

export function getRouteColor(type: number) {
    switch (type) {
        case 109:
            return "#8C4799"
        case 701:
        case 704:
        case 700:
        case 715:
        case 3:
            return "#007AC9"
        case 702:
            return "#FF6319"
        case 714:
            return "#007AC9"
        case 900:
            return "#007E79"
        case 0:
            return "#00985F"
        case 1:
            return "#FF6319"
        case 4:
        case 1008:
            return "#00B9E4"
        default:
            console.log("Unknown route type", type)
            return "#666666"
    }
}
/* 
--color-blue: #007AC9;
  --color-pink: #F092CD;
  --color-green: #00985F;
  --color-purple: #8C4799;
  --color-orange: #FF6319;
  --color-cyan: #00B9E4;
  --color-lime: #64BE1E;
  --color-turqoise: #007E79;
  --color-lightblue: #BEE4F8;
  --color-lightpink: #F4DEEA;
  --color-lightgreen: #D0E6BD;
  --color-warning: #FED100;
  --color-error: #DC0451;
  --color-background: #E8FAFF;
  --color-80: #333333;
  --color-40: #666666;
  --color-30: #888888;
  --color-10: #DDDDDC;
  --color-5: #f8fafc;
   */