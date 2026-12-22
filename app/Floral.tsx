import { useId } from 'react'

export function Floral({ verse = false }: { verse?: boolean }) {
  const id = 'rose' + useId().replace(/\W/g, '')
  return <div className={verse ? 'floral ochre' : 'floral'} aria-hidden="true">
    <svg width="0" height="0">
      <defs>
        <g id={id}>
          {Array.from({length:7}, (_,i) => <ellipse key={i} transform={`rotate(${i*360/7})`} cy="-4" rx="2.6" ry="4.7" fill="currentColor" stroke="#85492f" strokeWidth=".35"/>)}
          <circle r="2.6" fill="#dfb776" stroke="#865632" strokeWidth=".7"/>
          <circle r="1" fill="#865632"/>
        </g>
      </defs>
    </svg>
    {[0,1].map(side=><svg className="vine" key={side} viewBox="0 0 36 244" preserveAspectRatio="none">
      {[0,1,2,3].map(i=><g key={i} transform={`translate(0 ${i*60})`}>
        <path d="M13 62 C-5 36 35 31 13 2M12 52Q12 40 25 39Q34 38 30 30Q26 26 25 32M17 27Q3 25 4 12" stroke="#877345" fill="none" strokeWidth="1.1"/>
        <path d="M14 43Q2 41 3 29Q12 31 14 43M18 22Q19 9 30 8Q27 20 18 22M14 55Q21 44 30 48Q24 55 14 55" fill="#88865f" stroke="#70643b" strokeWidth=".55"/>
        <use href={'#'+id} transform="translate(10 10) scale(.86)"/>
        <use href={'#'+id} transform="translate(22 32) scale(.68)"/>
      </g>)}
    </svg>)}
    {verse && <svg className="crest" viewBox="0 0 150 38">
      {[1,-1].map(s=><g key={s} transform={`translate(75 26) scale(${s} 1)`}>
        <path d="M0 2Q20 -9 39 -5T70 -12M0 4Q22 9 38 -3" fill="none" stroke="#886137" strokeWidth="1.6"/>
        {[16,30,44,57].map(x=><path key={x} transform={`translate(${x} -5)`} d="M0 0Q-8 -2 -7 -11Q0 -9 0 0M4 0Q13 -3 14 5Q7 6 4 0" fill="#686c43"/>)}
        <use href={'#'+id} transform="translate(46 -11) scale(.52)" color="#c57e73"/>
      </g>)}
      <use href={'#'+id} transform="translate(75 17)" color="#bf7566"/>
    </svg>}
  </div>
}
