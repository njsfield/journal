import { Test, TestingModule } from '@nestjs/testing';
import { NotificationGateway } from './notification.gateway';
import { Server, Socket } from 'socket.io';

describe('NotificationGateway', () => {
  let gateway: NotificationGateway;
  let mockServer: Partial<Server>;
  let mockSocket: Partial<Socket>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [NotificationGateway],
    }).compile();

    // Suppress logger output during tests
    module.useLogger(false);

    gateway = module.get<NotificationGateway>(NotificationGateway);

    // Mock Socket.IO server
    mockServer = {
      to: jest.fn().mockReturnThis(),
      emit: jest.fn(),
    };
    gateway.server = mockServer as Server;

    // Mock Socket
    mockSocket = {
      id: 'socket-123',
      disconnect: jest.fn(),
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('handleConnection', () => {
    it('should log when client connects', () => {
      // Arrange
      const logSpy = jest.spyOn((gateway as any).logger, 'log');

      // Act
      gateway.handleConnection(mockSocket as Socket);

      // Assert
      expect(logSpy).toHaveBeenCalledWith('Client connected: socket-123');
    });
  });

  describe('handleDisconnect', () => {
    it('should log when client disconnects', () => {
      // Arrange
      const logSpy = jest.spyOn((gateway as any).logger, 'log');

      // Act
      gateway.handleDisconnect(mockSocket as Socket);

      // Assert
      expect(logSpy).toHaveBeenCalledWith('Client disconnected: socket-123');
    });

    it('should remove socket from userSockets map on disconnect', () => {
      // Arrange
      gateway.handleRegister(mockSocket as Socket, 'user-123');

      // Act
      gateway.handleDisconnect(mockSocket as Socket);

      // Assert - emit should warn about no active connections
      const warnSpy = jest.spyOn((gateway as any).logger, 'warn');
      gateway.emitToUser('user-123', 'test.event', { data: 'test' });
      expect(warnSpy).toHaveBeenCalledWith(
        'Cannot emit test.event to user user-123: No active connections'
      );
    });

    it('should remove user from map when last socket disconnects', () => {
      // Arrange
      gateway.handleRegister(mockSocket as Socket, 'user-123');

      // Act
      gateway.handleDisconnect(mockSocket as Socket);

      // Assert
      const userSockets = (gateway as any).userSockets;
      expect(userSockets.has('user-123')).toBe(false);
    });

    it('should keep user in map if other sockets remain', () => {
      // Arrange
      const socket2: Partial<Socket> = { id: 'socket-456' };
      gateway.handleRegister(mockSocket as Socket, 'user-123');
      gateway.handleRegister(socket2 as Socket, 'user-123');

      // Act
      gateway.handleDisconnect(mockSocket as Socket);

      // Assert
      const userSockets = (gateway as any).userSockets;
      expect(userSockets.has('user-123')).toBe(true);
      expect(userSockets.get('user-123').size).toBe(1);
    });
  });

  describe('handleRegister', () => {
    it('should register user with socket', () => {
      // Arrange
      const logSpy = jest.spyOn((gateway as any).logger, 'log');

      // Act
      gateway.handleRegister(mockSocket as Socket, 'user-123');

      // Assert
      expect(logSpy).toHaveBeenCalledWith('User user-123 registered with socket socket-123');
      const userSockets = (gateway as any).userSockets;
      expect(userSockets.has('user-123')).toBe(true);
      expect(userSockets.get('user-123').has('socket-123')).toBe(true);
    });

    it('should allow multiple sockets for same user', () => {
      // Arrange
      const socket2: Partial<Socket> = { id: 'socket-456' };

      // Act
      gateway.handleRegister(mockSocket as Socket, 'user-123');
      gateway.handleRegister(socket2 as Socket, 'user-123');

      // Assert
      const userSockets = (gateway as any).userSockets;
      expect(userSockets.get('user-123').size).toBe(2);
      expect(userSockets.get('user-123').has('socket-123')).toBe(true);
      expect(userSockets.get('user-123').has('socket-456')).toBe(true);
    });

    it('should create new Set for first socket registration', () => {
      // Act
      gateway.handleRegister(mockSocket as Socket, 'user-new');

      // Assert
      const userSockets = (gateway as any).userSockets;
      expect(userSockets.has('user-new')).toBe(true);
      expect(userSockets.get('user-new')).toBeInstanceOf(Set);
    });
  });

  describe('emitToUser', () => {
    it('should emit event to all user sockets', () => {
      // Arrange
      const socket2: Partial<Socket> = { id: 'socket-456' };
      gateway.handleRegister(mockSocket as Socket, 'user-123');
      gateway.handleRegister(socket2 as Socket, 'user-123');

      const eventData = { message: 'Test notification', analysisId: 'analysis-123' };

      // Act
      gateway.emitToUser('user-123', 'analysis.updated', eventData);

      // Assert
      expect(mockServer.to).toHaveBeenCalledWith('socket-123');
      expect(mockServer.to).toHaveBeenCalledWith('socket-456');
      expect(mockServer.emit).toHaveBeenCalledWith('analysis.updated', eventData);
      expect(mockServer.emit).toHaveBeenCalledTimes(2);
    });

    it('should log successful emission', () => {
      // Arrange
      gateway.handleRegister(mockSocket as Socket, 'user-123');
      const logSpy = jest.spyOn((gateway as any).logger, 'log');

      // Act
      gateway.emitToUser('user-123', 'test.event', { data: 'test' });

      // Assert
      expect(logSpy).toHaveBeenCalledWith(
        'Emitted test.event to user user-123 (1 connections)'
      );
    });

    it('should warn when user has no active connections', () => {
      // Arrange
      const warnSpy = jest.spyOn((gateway as any).logger, 'warn');

      // Act
      gateway.emitToUser('user-nonexistent', 'test.event', { data: 'test' });

      // Assert
      expect(warnSpy).toHaveBeenCalledWith(
        'Cannot emit test.event to user user-nonexistent: No active connections'
      );
      expect(mockServer.emit).not.toHaveBeenCalled();
    });

    it('should not emit when user socket set is empty', () => {
      // Arrange
      gateway.handleRegister(mockSocket as Socket, 'user-123');
      gateway.handleDisconnect(mockSocket as Socket);
      const warnSpy = jest.spyOn((gateway as any).logger, 'warn');

      // Act
      gateway.emitToUser('user-123', 'test.event', { data: 'test' });

      // Assert
      expect(warnSpy).toHaveBeenCalled();
      expect(mockServer.emit).not.toHaveBeenCalled();
    });
  });
});
