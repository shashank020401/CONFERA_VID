import React, { useState, useRef, useCallback, useEffect } from 'react'
import { MicIcon, MicOffIcon, VideoIcon, VideoOffIcon } from 'lucide-react'
import { motion } from 'framer-motion'
import { dummyRemoteParticipants } from '../assets/assets'
import toast from 'react-hot-toast'

/* ---------- toast styling (matches the dashboard theme) ---------- */
const toastStyle = {
    background: 'linear-gradient(135deg, rgba(15,12,41,0.9) 0%, rgba(48,43,99,0.8) 100%)',
    color: '#fff',
    border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: '9999px',
    padding: '10px 18px',
    fontSize: '14px',
    fontWeight: 500,
    backdropFilter: 'blur(16px)',
    boxShadow: '0 10px 30px -8px rgba(139,92,246,0.55)',
}

// Icon chip that pops in with a spring
const ToastIcon = ({ Icon, on }) => (
    <motion.span
        initial={{ scale: 0, rotate: -90 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 350, damping: 16 }}
        className='flex'
    >
        <Icon size={18} color={on ? '#a78bfa' : '#fb7185'} />
    </motion.span>
)

const useWebRTC = (_roomId, user, onMeetingEnded, _enabled = true) => {

    const [localStream, setLocalStream] = useState(null)
    const [remoteUsers, setRemoteUsers] = useState(dummyRemoteParticipants)
    const [audioEnabled, setAudioEnabled] = useState(true)
    const [videoEnabled, setVideoEnabled] = useState(true)

    const localStreamRef = useRef(null)

    // Initialize Local Camera Stream If Available 
    const initLocalStream = useCallback(async () => {
        try {
            if (navigator?.mediaDevices?.getUserMedia) {
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: true,
                    audio: true
                })
                localStreamRef.current = stream
                setLocalStream(stream)
                return stream
            }
        } catch (_error) {
            console.log('Mock WebRTC: Running In Camera Preview Fallback Mode')
        }
        return null
    }, [])

    useEffect(() => {
        initLocalStream()

        return () => {
            if (localStreamRef.current) {
                localStreamRef.current.getTracks().forEach((track) => track.stop())
            }
        }
    }, [initLocalStream])

    // Toogle Local Mic
    const toggleAudio = () => {
        const newState = !audioEnabled
        setAudioEnabled(newState)
        if (localStreamRef.current) {
            const audioTrack = localStreamRef.current.getAudioTracks()[0];
            if (audioTrack) audioTrack.enabled = newState
        }
        toast(newState ? 'Microphone Turned On' : 'Microphone Muted', {
            icon: <ToastIcon Icon={newState ? MicIcon : MicOffIcon} on={newState} />,
            style: toastStyle,
        })
    }

    //Toggle Camera 
    const toggleVideo = () => {
        const newState = !videoEnabled
        setVideoEnabled(newState)
        if (localStreamRef.current) {
            const videoTrack = localStreamRef.current.getVideoTracks()[0];
            if (videoTrack) videoTrack.enabled = newState
        }
        toast(newState ? 'Camera Turned On' : 'Camera Turned Off', {
            icon: <ToastIcon Icon={newState ? VideoIcon : VideoOffIcon} on={newState} />,
            style: toastStyle,
        })
    }

    // End Meeting For All
    const endMeeting = useCallback(() => {
        if (onMeetingEnded) {
            onMeetingEnded('Meeting Ended')
        }
    }, [onMeetingEnded])

    return {
        localStream,
        remoteUsers,
        audioEnabled,
        videoEnabled,
        toggleAudio,
        toggleVideo,
        endMeeting
    }
}

export default useWebRTC