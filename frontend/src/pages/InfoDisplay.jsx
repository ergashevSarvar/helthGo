import React, { useState, useEffect } from 'react';
import { Box, Typography, Container, Paper } from '@mui/material';
import { styled, keyframes } from '@mui/material/styles';
import { motion, AnimatePresence } from 'framer-motion';

// Animation keyframes for background
const gradientAnimation = keyframes`
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
`;

const PageWrapper = styled(Box)(({ theme }) => ({
    minHeight: '100vh',
    width: '100vw',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(-45deg, #ee7752, #e73c7e, #23a6d5, #23d5ab)',
    backgroundSize: '400% 400%',
    animation: `${gradientAnimation} 15s ease infinite`,
    overflow: 'hidden',
    position: 'relative',
}));

// Floating blurred circles for modern effect
const FloatingShape = styled(Box)(({ top, left, size, color, delay }) => ({
    position: 'absolute',
    top: top,
    left: left,
    width: size,
    height: size,
    borderRadius: '50%',
    background: color,
    filter: 'blur(80px)',
    opacity: 0.6,
    zIndex: 1,
    animation: `float 20s ease-in-out infinite`,
    animationDelay: delay,
    '@keyframes float': {
        '0%': { transform: 'translate(0, 0) rotate(0deg)' },
        '50%': { transform: 'translate(100px, 100px) rotate(180deg)' },
        '100%': { transform: 'translate(0, 0) rotate(360deg)' },
    },
}));

const GlassCard = styled(Paper)(({ theme }) => ({
    padding: theme.spacing(6),
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'rgba(255, 255, 255, 0.85)',
    backdropFilter: 'blur(20px)',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    borderRadius: '32px',
    boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
    maxWidth: '800px',
    width: '90%',
    zIndex: 10,
    textAlign: 'center',
}));

const LogoImage = styled('img')({
    width: '180px',
    marginBottom: '24px',
    filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.1))',
});

const Slogans = [
    "Salomatligingiz — bizning oliy maqsadimiz",
    "Zamonaviy texnologiyalar va yuqori malaka",
    "Ishonchli tashxis, samarali davolash",
    "Sizning sog'lig'ingiz — ishonchli qo'llarda",
    "Har bir bemorga alohida g'amxo'rlik"
];

export default function InfoDisplay() {
    const [sloganIndex, setSloganIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setSloganIndex((prev) => (prev + 1) % Slogans.length);
        }, 5000);
        return () => clearInterval(interval);
    }, []);

    const currentSlogan = Slogans[sloganIndex];

    return (
        <PageWrapper>
            {/* Background Decor */}
            <FloatingShape top="10%" left="10%" size="300px" color="#ff9a9e" delay="0s" />
            <FloatingShape top="60%" left="70%" size="400px" color="#a18cd1" delay="5s" />
            <FloatingShape top="30%" left="40%" size="200px" color="#fad0c4" delay="2s" />

            <GlassCard elevation={0}>
                <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.8 }}
                >
                    <LogoImage src="/logo_main.png" alt="Hadicha Medical Logo" />
                </motion.div>

                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.3, duration: 0.8 }}
                >
                    <Typography
                        variant="h2"
                        component="h1"
                        sx={{
                            fontWeight: 800,
                            color: '#1a237e',
                            mb: 2,
                            letterSpacing: '-1px',
                            background: 'linear-gradient(45deg, #1a237e, #0d47a1)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                        }}
                    >
                        Hadicha Medical
                    </Typography>
                </motion.div>

                <Box sx={{ height: '80px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={sloganIndex}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.5 }}
                        >
                            <Typography
                                variant="h4"
                                sx={{
                                    color: '#455a64',
                                    fontWeight: 500,
                                    fontStyle: 'italic',
                                }}
                            >
                                "{currentSlogan}"
                            </Typography>
                        </motion.div>
                    </AnimatePresence>
                </Box>

                <Box mt={6}>
                    <Typography variant="body1" color="textSecondary">
                        Navbatni kutayotganingiz uchun rahmat
                    </Typography>
                </Box>
            </GlassCard>
        </PageWrapper>
    );
}
