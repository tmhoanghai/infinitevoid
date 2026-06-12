/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Eye } from 'lucide-react';
import { VoidScene } from './components/VoidScene.tsx';

export default function App() {
  const [isDomainActive, setIsDomainActive] = useState(false);
  const [isSurging, setIsSurging] = useState(false);
  const [isBlackout, setIsBlackout] = useState(false);
  const [isBrightening, setIsBrightening] = useState(false);
  const [isShattering, setIsShattering] = useState(false);
  const [showFlash, setShowFlash] = useState(false);
  const [activationStep, setActivationStep] = useState(0);

  const audioRef = React.useRef<HTMLAudioElement | null>(null);
  const themeAudioRef = React.useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Auto-activate on mount
    expandDomain();
  }, []);

  const expandDomain = () => {
    if (!audioRef.current) {
      audioRef.current = new Audio('/sound/domainOpening.mp3');
    }
    if (!themeAudioRef.current) {
      themeAudioRef.current = new Audio('/sound/domainTheme.mp3');
    }
    
    audioRef.current.currentTime = 1;
    audioRef.current.play().catch(e => {
      console.log("Audio play blocked by browser, user needs to interact first", e);
      const resume = () => {
        audioRef.current?.play();
        window.removeEventListener('click', resume);
      };
      window.addEventListener('click', resume);
    });

    setActivationStep(2); // Start sequence
    setIsBlackout(true);
    
    // Timeline:
    // 0s: Start music (at 1s) + blackout
    // 6s: Start particles (Surge) at 7s file time
    // music.duration - 1s: Flash and Reveal domain

    // Stage 1: 6 seconds of initial play (1s to 7s file time)
    setTimeout(() => {
      setIsBlackout(false);
      setIsSurging(true);
      
      // Stage 2 & 3: Surge until music is near end, then reveal
      const checkMusicForReveal = () => {
        const musicCurrent = audioRef.current?.currentTime || 0;
        const musicDuration = audioRef.current?.duration || 30;
        
        if (musicCurrent >= musicDuration - 1.0 || audioRef.current?.ended) {
          setIsSurging(false);
          // Flash and Reveal
          setShowFlash(true);
          setTimeout(() => {
            setIsBlackout(false);
            setShowFlash(false);
            setIsDomainActive(true);
            setIsBrightening(true);
            setActivationStep(3);
            
            // Play theme music
            themeAudioRef.current?.play().catch(e => console.log("Theme audio blocked", e));
            
            // Domain lasts 35s in total
            // Cracking starts after 32s
            setTimeout(() => {
              setIsShattering(true);
              
              // Collapse after 3 more seconds (total 35s)
              setTimeout(() => {
                setIsShattering(false);
                collapseDomain();
                // Reactivate after 1 minute cooldown
                setTimeout(() => {
                  expandDomain();
                }, 60000);
              }, 3000);
            }, 32000);

            setTimeout(() => {
              setIsBrightening(false);
            }, 3000);
          }, 200); // Quick flash duration
        } else {
          setTimeout(checkMusicForReveal, 100);
        }
      };
      
      checkMusicForReveal();
    }, 6000);
  };

  const collapseDomain = () => {
    setIsDomainActive(false);
    setIsSurging(false);
    setIsBlackout(false);
    setIsBrightening(false);
    setIsShattering(false);
    setActivationStep(0);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (themeAudioRef.current) {
      themeAudioRef.current.pause();
      themeAudioRef.current.currentTime = 0;
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-[#020205] overflow-hidden font-sans text-white">
      {/* Background Effect */}
      <AnimatePresence>
        {(isDomainActive || isSurging) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-0"
          >
            <VoidScene isSurging={isSurging} isBrightening={isBrightening} isShattering={isShattering} />
            
            {/* Background Blobs for depth */}
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute top-[20%] left-[10%] w-[300px] h-[300px] bg-blue-600/10 rounded-full blur-[120px]" />
              <div className="absolute bottom-[10%] right-[5%] w-[400px] h-[400px] bg-blue-900/10 rounded-full blur-[150px]" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Blackout State */}
      <AnimatePresence>
        {isBlackout && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black"
          />
        )}
      </AnimatePresence>

      {/* Main UI Layer */}
      <div className="relative z-10 w-full min-h-screen flex flex-col p-8">
        {!isDomainActive && activationStep === 0 && (
          <div className="flex-1 flex items-center justify-center">
            {/* Empty center as per request to remove initializing text */}
          </div>
        )}

        {/* Active Domain Layout */}
        <AnimatePresence>
          {isDomainActive && activationStep === 3 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex-1 flex flex-col items-center justify-center relative"
            >
              {/* Domain Content */}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Extreme Flash Effect */}
      <AnimatePresence>
        {showFlash && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-white"
          />
        )}
      </AnimatePresence>
    </div>
  );
}
