import React, {useEffect, useState} from 'react'

// Simple SVG-based animated hand. Map words to simple animations.
export default function Avatar({phrase}){
  const [current, setCurrent] = useState('')

  useEffect(()=>{
    if(phrase && phrase.trim()){ setCurrent(phrase); animateFor(phrase) }
  },[phrase])

  function animateFor(text){
    // Real app: use a signed dataset + 3D avatar. Here we show demo animations for keywords.
    // For longer phrases, break into words and animate sequentially.
  }

  const word = (current||'').split(' ')[0]

  return (
    <div className="avatar">
      <div className="avatar-box">
        <SVGHand animationKey={word} />
      </div>
      <div className="avatar-caption">Showing: {current || '—'}</div>
    </div>
  )
}

function SVGHand({animationKey}){
  // a simplified hand SVG that changes pose for a few keys
  const pose = animationKey === 'hello' ? 'open' : animationKey === 'yes' ? 'fist' : animationKey === 'one' ? 'point' : 'rest'
  return (
    <svg width="240" height="240" viewBox="0 0 200 200">
      {/* Palm */}
      <rect x="60" y="80" width="80" height="60" rx="20" fill="#ffd4b8" />
      {/* Fingers: render according to pose */}
      {pose === 'open' && (
        <g>
          <rect x="55" y="15" width="12" height="70" rx="6" fill="#ffd4b8" />
          <rect x="80" y="5" width="12" height="80" rx="6" fill="#ffd4b8" />
          <rect x="105" y="5" width="12" height="80" rx="6" fill="#ffd4b8" />
          <rect x="130" y="15" width="12" height="70" rx="6" fill="#ffd4b8" />
        </g>
      )}
      {pose === 'fist' && (
        <g>
          <rect x="65" y="50" width="70" height="30" rx="15" fill="#ffd4b8" />
        </g>
      )}
      {pose === 'point' && (
        <g>
          <rect x="80" y="5" width="12" height="80" rx="6" fill="#ffd4b8" />
          <rect x="105" y="50" width="40" height="30" rx="15" fill="#ffd4b8" />
        </g>
      )}
      {pose === 'rest' && (
        <g>
          <rect x="90" y="45" width="20" height="60" rx="10" fill="#ffd4b8" />
        </g>
      )}
    </svg>
  )
}
