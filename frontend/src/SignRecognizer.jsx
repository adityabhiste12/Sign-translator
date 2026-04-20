import React, {useRef, useEffect, useState} from 'react'
import * as tf from '@tensorflow/tfjs'
import * as handPoseDetection from '@tensorflow-models/hand-pose-detection'
import '@mediapipe/hands'

export default function SignRecognizer({onRecognized}){
  const videoRef = useRef(null)
  const [model, setModel] = useState(null)
  const rafRef = useRef(null)

  useEffect(()=>{
    let mounted = true
    async function init(){
      await tf.ready()
      const detector = await handPoseDetection.createDetector(handPoseDetection.SupportedModels.MediaPipeHands, {
        runtime: 'mediapipe',
        modelType: 'full',
        solutionPath: 'https://cdn.jsdelivr.net/npm/@mediapipe/hands'
      })
      if(!mounted) return
      setModel(detector)
      await startVideo()
    }
    init()
    return ()=>{ mounted=false; if(rafRef.current) cancelAnimationFrame(rafRef.current) }
  },[])

  async function startVideo(){
    if(!navigator.mediaDevices) return
    const stream = await navigator.mediaDevices.getUserMedia({video: {facingMode: 'user'}, audio: false})
    if(videoRef.current){
      videoRef.current.srcObject = stream
      await videoRef.current.play()
      loop()
    }
  }

  async function loop(){
    if(!videoRef.current || !model) { rafRef.current = requestAnimationFrame(loop); return }
    try{
      const hands = await model.estimateHands(videoRef.current, {flipHorizontal:true})
      if(hands && hands.length>0){
        // rudimentary rule-based gesture recognizer for demo purposes
        const gesture = simpleGestureClassifier(hands[0])
        if(gesture) onRecognized(gesture)
      }
    }catch(e){ console.warn(e) }
    rafRef.current = requestAnimationFrame(loop)
  }

  return (
    <div className="sign-recognizer">
      <video ref={videoRef} className="cam" playsInline muted style={{width:'320px',height:'240px',borderRadius:8}} />
      <div className="hint">Show hand clearly in front of camera. (MVP: few words only)</div>
    </div>
  )
}

// Demo, extremely simple mapping using distance/positions
function simpleGestureClassifier(hand){
  // hand.keypoints or landmarks depending on model version
  const keypoints = hand.keypoints3D || hand.keypoints || hand.landmarks
  if(!keypoints) return null
  // naive: finger extended count
  // using landmarks from mediapipe: indices 4 thumb tip, 8 index tip, 12 middle, 16 ring, 20 pinky
  const tips = [4,8,12,16,20]
  let extended = 0
  try{
    for(const i of tips){
      const tip = keypoints[i]
      const pip = keypoints[i-2]
      if(!tip || !pip) continue
      if(tip.y < pip.y) extended++ // tip above pip => extended (camera coords)
    }
  }catch(e){ }

  // example rules
  if(extended === 5) return 'hello' // open hand
  if(extended === 0) return 'yes' // fist
  if(extended === 1) return 'one' // index only
  if(extended === 2) return 'no' // two fingers
  return null
}
