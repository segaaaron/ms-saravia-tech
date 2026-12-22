// Único formato de día para la web y el panel: «Hoy, 17 dic» · «Dom, 20 dic» / «Today, Dec 17» · «Sun, Dec 20».
const DOW = { es: ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'], en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] }
const MON = { es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'], en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] }
export function dayFmt(d: Date, diff: number, es: boolean): string {
  const k = es ? 'es' : 'en'
  const lead = diff === 0 ? (es ? 'Hoy' : 'Today') : diff === 1 ? (es ? 'Mañana' : 'Tomorrow') : DOW[k][d.getDay()]
  return lead + ', ' + (es ? d.getDate() + ' ' + MON.es[d.getMonth()] : MON.en[d.getMonth()] + ' ' + d.getDate())
}
