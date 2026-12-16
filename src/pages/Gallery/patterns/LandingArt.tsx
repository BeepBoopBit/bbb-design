import { useId } from 'react'

export type ArtworkKind = 'garden' | 'market' | 'tides'

/** Original illustrated scenes. Replace with the artist's actual work and descriptions. */
export function ProjectArtwork({ kind, decorative = false }: { kind: ArtworkKind; decorative?: boolean }) {
  const titleId = useId()
  const labels = {
    garden: 'Rooftop garden: a gardener waters oversized plants above city windows while a cat watches.',
    market: 'An evening market: a striped fruit stall, a shopkeeper, and a bicycle beneath a pale moon.',
    tides: 'A coastal notebook: a small sailboat passes a striped lighthouse and a winding shore.',
  }
  return <svg className={`bbb-landing-art bbb-landing-art--${kind}`} viewBox="0 0 600 700"
    role={decorative ? undefined : 'img'} aria-hidden={decorative || undefined}
    aria-labelledby={decorative ? undefined : titleId} focusable="false">
    {!decorative && <title id={titleId}>{labels[kind]}</title>}
    <path className="bbb-art-paper" d="M0 0h600v700H0z" />
    {kind === 'garden' && <>
      <circle className="bbb-art-sun" cx="470" cy="110" r="61" />
      <path className="bbb-art-blue" d="M0 330h65v-83h75v111h63v-39h90v381H0zM447 275h82v-70h71v495H447z" />
      <g className="bbb-art-paper">{[0, 1, 2, 3].map(row => <g key={row}>{[0, 1, 2].map(col => <path key={col} d={`M${20 + col * 78} ${380 + row * 85}h29v45h-29z`} />)}</g>)}</g>
      <path className="bbb-art-sun bbb-art-outline" d="m96 397 279-81 163 104-282 96Z" />
      <path className="bbb-art-rust bbb-art-outline" d="m96 397 160 119v184H96Z" />
      <path className="bbb-art-blue bbb-art-outline" d="m256 516 282-96v280H256Z" />
      <g className="bbb-art-paper">{[0, 1].map(row => <g key={row}>{[0, 1, 2].map(col => <path key={col} d={`m${290 + col * 78} ${554 + row * 87} 33-11v43l-33 11Z`} />)}</g>)}</g>
      <path className="bbb-art-rust bbb-art-outline" d="m127 340 80-10-9 67-53 9ZM351 300l69 5-12 69-43-3Z" />
      <g className="bbb-art-line"><path d="m167 350-7-202m0 98-52-53m55 95 48-77m176 100 2-130m-2 80-37-29m38 8 34-42" /></g>
      <g className="bbb-art-green bbb-art-outline">
        <path d="M160 171c-53 2-71-27-64-63 48 0 67 19 64 63ZM159 215c42-4 64-36 55-76-43 5-63 30-55 76ZM155 268c-52-2-70-28-61-64 45 2 65 25 61 64ZM165 305c52-5 76-43 64-82-47 10-72 38-64 82ZM386 208c-34-3-53-25-46-55 37 2 53 22 46 55ZM388 244c34-2 57-25 51-57-36 0-55 20-51 57ZM382 280c-35 1-56-22-52-51 35-3 54 15 52 51Z" />
      </g>
      <circle className="bbb-art-ink" cx="280" cy="278" r="20" />
      <path className="bbb-art-rust bbb-art-outline" d="m262 302 37-5 24 66-59 12Z" />
      <g className="bbb-art-line"><path d="m271 373-9 59 24 3m21-68 21 46 23-7m-65-95 42 10 24-30m-85 23-29 33" /></g>
      <path className="bbb-art-sun bbb-art-outline" d="m326 279 31-9 12 32-31 9Zm30 0 23-13 15 12-24 15" />
      <path className="bbb-art-line" strokeDasharray="3 10" d="m392 285 20 41" />
      <path className="bbb-art-ink" d="M408 430c-3-21 7-37 21-36l-1-17 13 12 13-8-1 20c17 16 14 39-5 42h-31c-18 0-24-9-20-19l9-19c-3 20 1 25 10 25Z" />
      <path className="bbb-art-paper-stroke" fill="none" strokeWidth="3" d="m435 405 3 1m6-3 3 1" />
      <g className="bbb-art-line"><path d="m105 462 110 84v154m-99-207 89 68m-89-27 89 67m-89-26 89 67m-89-25 89 67" /></g>
    </>}
    {kind === 'market' && <>
      <path className="bbb-art-blue" d="M0 0h600v290H0z" />
      <circle className="bbb-art-sun" cx="465" cy="95" r="42" />
      <g className="bbb-art-paper">{[[65, 68], [173, 116], [304, 56], [550, 170]].map(([cx, cy]) => <circle key={cx} cx={cx} cy={cy} r="4" />)}</g>
      <path className="bbb-art-rust bbb-art-outline" d="M74 270h402v299H74Z" />
      <path className="bbb-art-ink" d="M98 288h354v209H98z" />
      <path className="bbb-art-sun bbb-art-outline" d="m58 267 40-104h354l42 104Z" />
      <g className="bbb-art-rust">{[0, 1, 2, 3].map(index => <path key={index} d={`m${103 + index * 96} 163h39l12 104h-52Z`} />)}</g>
      <path className="bbb-art-paper bbb-art-outline" d="M58 267h436v28q-27 28-54 0-27 28-54 0-27 28-54 0-27 28-54 0-27 28-54 0-27 28-54 0-27 28-54 0-29 27-58 0Z" />
      <circle className="bbb-art-paper" cx="331" cy="350" r="24" />
      <path className="bbb-art-blue" d="M305 380q27-17 54 0l21 83h-98Z" />
      <path className="bbb-art-line" d="m310 397-36 27-34-8m111-21 23 26 29-9" />
      <path className="bbb-art-sun bbb-art-outline" d="M85 456h378v58H85Z" />
      <g className="bbb-art-green bbb-art-outline">{[0, 1, 2, 3, 4].map(index => <circle key={index} cx={122 + index * 42} cy={441 - index % 2 * 14} r="21" />)}</g>
      <path className="bbb-art-paper bbb-art-outline" d="m350 422 84-5-7 41h-66Z" />
      <g className="bbb-art-line"><path d="M75 568h401M0 617l600-47M0 666l600-47M111 516v45m330-45v45" /></g>
      <g className="bbb-art-paper bbb-art-outline"><circle cx="407" cy="590" r="52" /><circle cx="546" cy="590" r="52" /></g>
      <g className="bbb-art-line"><path d="m407 590 54-84 32 84Zm54-84 85 84m-102-102h41m5-17h33l23 119m-23-119 10-17h20" /></g>
    </>}
    {kind === 'tides' && <>
      <path className="bbb-art-blue" d="M0 260q165-75 300 10t300-6v436H0Z" />
      <circle className="bbb-art-sun" cx="445" cy="122" r="57" />
      <path className="bbb-art-green bbb-art-outline" d="M0 141q151 9 200 157t-21 237q-40 68 60 165H0Z" />
      <path className="bbb-art-sun" d="M0 310q130 53 110 150T91 700h45q-47-155 19-253T0 262Z" />
      <path className="bbb-art-paper bbb-art-outline" d="m86 290 19-163h64l20 163Z" />
      <path className="bbb-art-rust" d="m101 166 71 8 5 38-80-7Zm-9 75 89 9 4 32-97-9Z" />
      <path className="bbb-art-ink" d="M102 107h71v23h-71zM92 106l45-37 46 37Z" />
      <path className="bbb-art-sun" d="M114 111h14v15h-14zM145 111h14v15h-14z" />
      <path className="bbb-art-line" d="M136 70V46m-29 244h62" />
      <g className="bbb-art-paper-stroke" fill="none" strokeWidth="4">
        <path d="M242 329q62-24 122 0t124 0M282 363q60-24 120 0t124 0M227 403q63-24 125 0t124 0M282 565q60-24 120 0t124 0M230 602q60-24 120 0t124 0M280 638q60-24 120 0t124 0" />
      </g>
      <path className="bbb-art-sun bbb-art-outline" d="m294 475 179-15-39 48-104 8Z" />
      <path className="bbb-art-paper bbb-art-outline" d="m378 307-6 153-79 7Z" />
      <path className="bbb-art-rust bbb-art-outline" d="m392 326 68 119-73 7Z" />
      <path className="bbb-art-line" d="m378 307 5 183M38 572l20-6m-7 38 22-6m-37 46 24-6M300 104q13-17 26 0 13-17 26 0" />
    </>}
  </svg>
}
