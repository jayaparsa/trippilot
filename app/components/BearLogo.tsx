// AgentOso bear mark — "Agente" + "Oso" (Spanish for bear) = Agent Bear
export default function BearLogo({ size = 'sm' }: { size?: 'sm' | 'md' }) {
  const boxSize = size === 'md' ? 'w-7 h-7' : 'w-6 h-6'
  const svgSize = size === 'md' ? 18 : 15

  return (
    <div className={`${boxSize} rounded-lg bg-rose-500 flex items-center justify-center flex-shrink-0`}>
      {/* Bear face: two ears + head, white on rose */}
      <svg width={svgSize} height={svgSize} viewBox="0 0 28 28" fill="white">
        <circle cx="6"  cy="8"  r="4.5" />   {/* left ear  */}
        <circle cx="22" cy="8"  r="4.5" />   {/* right ear */}
        <circle cx="14" cy="19" r="11"  />   {/* head      */}
      </svg>
    </div>
  )
}
