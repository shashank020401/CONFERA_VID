import React, { useState, useCallback, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  useMotionValue,
  useSpring,
  useTransform,
  useMotionTemplate,
} from 'framer-motion'
import { VideoIcon } from 'lucide-react'
import toast from 'react-hot-toast'
import { dummyUser, dummyMeetingDetails } from '../assets/assets'
import VideoGrid from '../components/Meeting/VideoGrid'
import ChatPanel from '../components/Meeting/ChatPanel'
import ParticipantsList from '../components/Meeting/ParticipantsList'
import ControlBar from '../components/Meeting/ControlBar'
import MeetingHeader from '../components/Meeting/MeetingHeader'
import useWebRTC from '../hooks/useWebRTC'
import useChat from '../hooks/useChat'

const MeetingRoom = () => {

  const { meetingId } = useParams()
  const navigate = useNavigate()
  const userdata = dummyUser
  const reduce = useReducedMotion()

  const [isParticipantsOpen, setIsParticipantsOpen] = useState(false)
  const [ready, setReady] = useState(false)

  const handleMeetingEnded = useCallback((message) => {
    toast.success(message || 'Meeting Ended')
    navigate('/dashboard')
  }, [navigate])

  //Intialize WebRTC
  const { localStream, remoteUsers, audioEnabled, videoEnabled, toggleAudio, toggleVideo, endMeeting } = useWebRTC(meetingId, userdata, handleMeetingEnded)

  //  Intialize Chat
  const { messages, sendMessage, unreadCount, isChatOpen, toggleChat } = useChat(meetingId, userdata)

  const isHost = true

  const handleLeave = () => {
    toast('You left the meeting')
    navigate('/dashboard')
  }

  const handleEndMeeting = () => {
    endMeeting()
  }

  // only one side panel is open at a time
  const handleToggleChat = () => {
    if (!isChatOpen) setIsParticipantsOpen(false)
    toggleChat()
  }

  const handleToggleParticipants = () => {
    if (!isParticipantsOpen && isChatOpen) toggleChat()
    setIsParticipantsOpen((v) => !v)
  }

  const sidePanelOpen = isChatOpen || isParticipantsOpen

  /* ---------- intro splash ---------- */
  useEffect(() => {
    const t = setTimeout(() => setReady(true), reduce ? 0 : 1500)
    return () => clearTimeout(t)
  }, [reduce])

  /* ---------- cursor-reactive background ---------- */
  const mx = useMotionValue(-600)
  const my = useMotionValue(-600)
  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const sx = useSpring(px, { stiffness: 50, damping: 20 })
  const sy = useSpring(py, { stiffness: 50, damping: 20 })

  const spotlight = useMotionTemplate`radial-gradient(520px circle at ${mx}px ${my}px, rgba(139,92,246,0.14), transparent 60%)`
  const slowX = useTransform(sx, [0, 1], [-40, 40])
  const slowY = useTransform(sy, [0, 1], [-30, 30])
  const fastX = useTransform(sx, [0, 1], [60, -60])
  const fastY = useTransform(sy, [0, 1], [40, -40])

  const onMouseMove = (e) => {
    if (reduce) return
    mx.set(e.clientX)
    my.set(e.clientY)
    px.set(e.clientX / window.innerWidth)
    py.set(e.clientY / window.innerHeight)
  }

  return (
    <div
      onMouseMove={onMouseMove}
      className='h-screen w-screen text-white flex flex-col overflow-hidden relative font-sans'
      style={{ backgroundImage: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)' }}
    >

      {/* ================= Animated background ================= */}
      <div className='pointer-events-none absolute inset-0 z-0 overflow-hidden'>

        {/* grid texture */}
        <div
          className='absolute inset-0 opacity-[0.07]'
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)',
            backgroundSize: '56px 56px',
            maskImage: 'radial-gradient(ellipse at center, black 25%, transparent 75%)',
            WebkitMaskImage: 'radial-gradient(ellipse at center, black 25%, transparent 75%)',
          }}
        />

        {/* drifting aurora blobs (outer = parallax, inner = drift) */}
        <motion.div style={reduce ? undefined : { x: slowX, y: slowY }} className='absolute -left-24 top-1/4'>
          <motion.div
            animate={reduce ? undefined : { x: [0, 50, -20, 0], y: [0, -40, 30, 0], scale: [1, 1.15, 0.95, 1] }}
            transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
            className='h-80 w-80 rounded-full bg-[#8b5cf6]/25 blur-[140px]'
          />
        </motion.div>

        <motion.div style={reduce ? undefined : { x: fastX, y: fastY }} className='absolute -right-24 bottom-1/4'>
          <motion.div
            animate={reduce ? undefined : { x: [0, -40, 30, 0], y: [0, 30, -40, 0], scale: [1, 0.9, 1.15, 1] }}
            transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
            className='h-80 w-80 rounded-full bg-[#6366f1]/20 blur-[150px]'
          />
        </motion.div>

        <motion.div style={reduce ? undefined : { x: slowX, y: fastY }} className='absolute left-1/2 top-0'>
          <motion.div
            animate={reduce ? undefined : { x: [0, 60, -50, 0], scale: [1, 1.2, 1] }}
            transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }}
            className='h-64 w-64 rounded-full bg-[#06b6d4]/10 blur-[130px]'
          />
        </motion.div>

        <motion.div style={reduce ? undefined : { x: fastX, y: slowY }} className='absolute bottom-0 left-1/3'>
          <motion.div
            animate={reduce ? undefined : { x: [0, -50, 40, 0], scale: [1, 1.1, 0.95, 1] }}
            transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
            className='h-64 w-64 rounded-full bg-[#ec4899]/10 blur-[130px]'
          />
        </motion.div>

        {/* cursor spotlight */}
        {!reduce && <motion.div className='absolute inset-0' style={{ backgroundImage: spotlight }} />}
      </div>

      {/* Top Bar */}
      <MeetingHeader
        title={dummyMeetingDetails.title}
        meetingId={meetingId || dummyMeetingDetails.meetingId}
        ready={ready} />

      {/* Main Content Area */}
      <div className='flex-1 min-h-0 flex overflow-hidden relative z-10'>

        {/* Video Grid */}
        <VideoGrid
          localStream={localStream}
          localUser={userdata}
          remoteUsers={remoteUsers}
          audioEnabled={audioEnabled}
          videoEnabled={videoEnabled} />

        {/* Side panels: the column grows open and pushes the grid (grid animates via layout) */}
        <AnimatePresence initial={false}>
          {sidePanelOpen && (
            <motion.div
              key='side-panels'
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 320, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 170, damping: 24 }}
              className='relative h-full shrink-0 overflow-hidden'
            >
              <div className='relative h-full w-80'>

                {/* In-Meeting Chat Drawer */}
                <div className='pointer-events-none absolute inset-0 [&>aside]:pointer-events-auto'>
                  <ChatPanel
                    isOpen={isChatOpen}
                    onClose={toggleChat}
                    messages={messages}
                    onSendMessage={sendMessage}
                    currentUser={userdata} />
                </div>

                {/* Participants Drawer */}
                <div className='pointer-events-none absolute inset-0 [&>aside]:pointer-events-auto'>
                  <ParticipantsList
                    isOpen={isParticipantsOpen}
                    onClose={() => setIsParticipantsOpen(false)}
                    localUser={userdata}
                    localAudio={audioEnabled}
                    localVideo={videoEnabled}
                    remoteUsers={remoteUsers}
                    meetingHostId={dummyMeetingDetails.hostId ?? userdata.id} />
                </div>

              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>

      {/* Bottom Floating Control Bar */}
      <ControlBar
        roomId={meetingId || dummyMeetingDetails.meetingId}
        audioEnabled={audioEnabled}
        videoEnabled={videoEnabled}
        onToggleAudio={toggleAudio}
        onToggleVideo={toggleVideo}
        onToggleChat={handleToggleChat}
        onToggleParticipants={handleToggleParticipants}
        isChatOpen={isChatOpen}
        isParticipantsOpen={isParticipantsOpen}
        unreadCount={unreadCount}
        participantCount={remoteUsers.length + 1}
        isHost={isHost}
        onLeave={handleLeave}
        onEndMeeting={handleEndMeeting} />

      {/* ================= Intro splash ================= */}
      <AnimatePresence>
        {!ready && !reduce && (
          <motion.div
            key='splash'
            exit={{ opacity: 0, scale: 1.06, filter: 'blur(14px)' }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className='absolute inset-0 z-[60] flex flex-col items-center justify-center gap-7'
            style={{ backgroundImage: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)' }}
          >
            <div className='relative'>
              <span className='absolute inset-0 animate-ping rounded-3xl bg-[#8b5cf6]/30' />
              <motion.div
                initial={{ scale: 0, rotate: -90 }}
                animate={{ scale: [1, 1.08, 1], rotate: 0 }}
                transition={{ scale: { duration: 1.6, repeat: Infinity, ease: 'easeInOut' }, rotate: { type: 'spring', stiffness: 200, damping: 14 } }}
                className='relative flex h-20 w-20 items-center justify-center rounded-3xl border border-white/20 bg-gradient-to-br from-[#8b5cf6] to-[#6366f1] text-white shadow-2xl shadow-[#8b5cf6]/50'
              >
                <VideoIcon size={34} />
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className='text-center'
            >
              <p className='text-xl font-semibold tracking-tight text-white'>Joining {dummyMeetingDetails.title}</p>
              <p className='mt-1 font-mono text-sm text-[#a78bfa]'>{meetingId || dummyMeetingDetails.meetingId}</p>
            </motion.div>

            <div className='h-1 w-56 overflow-hidden rounded-full bg-white/10'>
              <motion.div
                className='h-full rounded-full bg-gradient-to-r from-[#a78bfa] via-[#8b5cf6] to-[#6366f1]'
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  )
}

export default MeetingRoom