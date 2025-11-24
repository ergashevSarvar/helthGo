// src/hooks/useWebSocket.js
import { useEffect, useRef, useState } from 'react';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';

const getWebSocketUrl = () => {
    // Determine WebSocket URL based on environment
    if (process.env.REACT_APP_WS_URL) {
        return process.env.REACT_APP_WS_URL;
    }

    if (process.env.NODE_ENV === 'development') {
        return process.env.REACT_APP_DEV_WS_URL || 'http://localhost:8080/ws/bookings';
    }

    // Production: Use WebSocket subdomain
    if (typeof window !== 'undefined') {
        const hostname = window.location.hostname;
        const protocol = window.location.protocol === 'https:' ? 'https:' : 'http:';
        
        if (hostname === 'mermaid.uz' || hostname === 'www.mermaid.uz') {
            return `${protocol}//api.mermaid.uz/ws/bookings`;
        }
        if (hostname === 'mctac.uz' || hostname === 'www.mctac.uz') {
            return `${protocol}//api.mctac.uz/ws/bookings`;
        }
        // Fallback to same origin
        return `${protocol}//${window.location.host}/ws/bookings`;
    }

    return 'https://api.mctac.uz/ws/bookings';
};

export const useWebSocket = (onMessage, onError) => {
    const [isConnected, setIsConnected] = useState(false);
    const wsRef = useRef(null);
    const reconnectTimeoutRef = useRef(null);
    const reconnectAttempts = useRef(0);
    const maxReconnectAttempts = 5;
    const reconnectDelay = 3000; // 3 seconds

    const connect = () => {
        try {
            const wsUrl = getWebSocketUrl();
            console.log('Connecting to WebSocket:', wsUrl);
            
            const token = localStorage.getItem('token');
            
            // Use STOMP over SockJS
            const client = new Client({
                webSocketFactory: () => new SockJS(wsUrl),
                reconnectDelay: reconnectDelay,
                heartbeatIncoming: 4000,
                heartbeatOutgoing: 4000,
                onConnect: (frame) => {
                    console.log('WebSocket connected');
                    setIsConnected(true);
                    reconnectAttempts.current = 0;
                    
                    // Subscribe to booking updates
                    client.subscribe('/topic/bookings', (message) => {
                        try {
                            const data = JSON.parse(message.body);
                            console.log('WebSocket message received:', data);
                            if (onMessage) {
                                onMessage(data);
                            }
                        } catch (error) {
                            console.error('Error parsing WebSocket message:', error);
                        }
                    });
                },
                onStompError: (frame) => {
                    console.error('STOMP error:', frame);
                    setIsConnected(false);
                    if (onError) {
                        onError(frame);
                    }
                },
                onDisconnect: () => {
                    console.log('WebSocket disconnected');
                    setIsConnected(false);
                    
                    // Attempt to reconnect
                    if (reconnectAttempts.current < maxReconnectAttempts) {
                        reconnectAttempts.current += 1;
                        console.log(`Attempting to reconnect (${reconnectAttempts.current}/${maxReconnectAttempts})...`);
                        reconnectTimeoutRef.current = setTimeout(() => {
                            connect();
                        }, reconnectDelay);
                    } else {
                        console.error('Max reconnection attempts reached');
                    }
                },
            });

            client.activate();
            wsRef.current = client;
        } catch (error) {
            console.error('Error creating WebSocket connection:', error);
            setIsConnected(false);
        }
    };

    useEffect(() => {
        connect();

        return () => {
            if (reconnectTimeoutRef.current) {
                clearTimeout(reconnectTimeoutRef.current);
            }
            if (wsRef.current) {
                wsRef.current.close();
            }
        };
    }, []);

    const sendMessage = (message) => {
        if (wsRef.current && wsRef.current.connected) {
            wsRef.current.publish({
                destination: '/app/bookings',
                body: JSON.stringify(message),
            });
        } else {
            console.warn('WebSocket is not connected');
        }
    };

    return { isConnected, sendMessage };
};

