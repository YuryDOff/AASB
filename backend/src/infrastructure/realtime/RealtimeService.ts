import { Server, Socket } from 'socket.io';

export class RealtimeService {
  private io: Server;

  constructor(io: Server) {
    this.io = io;
    this.setupEventHandlers();
  }

  private setupEventHandlers() {
    this.io.on('connection', (socket: Socket) => {
      console.log(`Client connected: ${socket.id}`);

      socket.on('project:subscribe', async (projectId: string) => {
        socket.join(`project:${projectId}`);
        console.log(`Client ${socket.id} subscribed to project ${projectId}`);
      });

      socket.on('project:unsubscribe', (projectId: string) => {
        socket.leave(`project:${projectId}`);
        console.log(`Client ${socket.id} unsubscribed from project ${projectId}`);
      });

      socket.on('disconnect', () => {
        console.log(`Client disconnected: ${socket.id}`);
      });
    });
  }

  broadcastToProject(projectId: string, event: string, data: any) {
    this.io.to(`project:${projectId}`).emit(event, data);
  }

  notifyDraftCreated(projectId: string, draft: any) {
    this.broadcastToProject(projectId, 'draft:created', draft);
  }

  notifyDraftUpdated(projectId: string, draft: any) {
    this.broadcastToProject(projectId, 'draft:updated', draft);
  }

  notifyCommit(projectId: string, result: any) {
    this.broadcastToProject(projectId, 'commit:completed', result);
    
    if (result.impacts) {
      this.broadcastToProject(projectId, 'impact:analysis:completed', {
        entityId: result.versionId,
        impacts: result.impacts
      });
    }
  }

  notifyLLMGeneration(projectId: string, taskId: string) {
    this.broadcastToProject(projectId, 'llm:generation:started', {
      taskId,
      timestamp: new Date()
    });
  }

  notifyLLMGenerationCompleted(projectId: string, taskId: string, result: any) {
    this.broadcastToProject(projectId, 'llm:generation:completed', {
      taskId,
      result,
      timestamp: new Date()
    });
  }
}
