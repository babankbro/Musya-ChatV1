import { PgUserRepository } from '../database/PgUserRepository';
import { PgChatRepository } from '../database/PgChatRepository';
import { PgFileRepository } from '../database/PgFileRepository';
import { PgDomainRepository } from '../database/PgDomainRepository';
import { MinioStorageService } from '../storage/MinioStorageService';
import { GeminiAIService } from '../ai/GeminiAIService';
import { OpenMeteoAdapter } from '../external/OpenMeteoAdapter';
import { ThaiJOAdapter } from '../external/ThaiJOAdapter';
import { BcryptAuthService } from '../auth/BcryptAuthService';
import { LoginUseCase } from '@/usecases/auth/LoginUseCase';
import { RegisterUseCase } from '@/usecases/auth/RegisterUseCase';
import { GetSessionsUseCase } from '@/usecases/chat/GetSessionsUseCase';
import { CreateSessionUseCase } from '@/usecases/chat/CreateSessionUseCase';
import { UploadFileUseCase } from '@/usecases/files/UploadFileUseCase';
import { ExtractAPAUseCase } from '@/usecases/files/ExtractAPAUseCase';
import { QueryDomainDataUseCase } from '@/usecases/admin/QueryDomainDataUseCase';
import { ManageUsersUseCase } from '@/usecases/admin/ManageUsersUseCase';
import { ImportCSVUseCase } from '@/usecases/admin/ImportCSVUseCase';
import { GetForecastUseCase } from '@/usecases/weather/GetForecastUseCase';

export interface Container {
  userRepo: PgUserRepository;
  chatRepo: PgChatRepository;
  fileRepo: PgFileRepository;
  domainRepo: PgDomainRepository;
  storageService: MinioStorageService;
  aiService: GeminiAIService;
  weatherService: OpenMeteoAdapter;
  journalService: ThaiJOAdapter;
  authService: BcryptAuthService;
  loginUseCase: LoginUseCase;
  registerUseCase: RegisterUseCase;
  getSessionsUseCase: GetSessionsUseCase;
  createSessionUseCase: CreateSessionUseCase;
  uploadFileUseCase: UploadFileUseCase;
  extractAPAUseCase: ExtractAPAUseCase;
  queryDomainDataUseCase: QueryDomainDataUseCase;
  manageUsersUseCase: ManageUsersUseCase;
  importCSVUseCase: ImportCSVUseCase;
  getForecastUseCase: GetForecastUseCase;
}

let container: Container | null = null;

export function getContainer(): Container {
  if (!container) {
    const userRepo = new PgUserRepository();
    const chatRepo = new PgChatRepository();
    const fileRepo = new PgFileRepository();
    const domainRepo = new PgDomainRepository();
    const storageService = new MinioStorageService();
    const aiService = new GeminiAIService();
    const weatherService = new OpenMeteoAdapter();
    const journalService = new ThaiJOAdapter();
    const authService = new BcryptAuthService();

    container = {
      userRepo,
      chatRepo,
      fileRepo,
      domainRepo,
      storageService,
      aiService,
      weatherService,
      journalService,
      authService,
      loginUseCase: new LoginUseCase(userRepo, authService),
      registerUseCase: new RegisterUseCase(userRepo, authService),
      getSessionsUseCase: new GetSessionsUseCase(chatRepo),
      createSessionUseCase: new CreateSessionUseCase(chatRepo),
      uploadFileUseCase: new UploadFileUseCase(storageService, fileRepo, aiService),
      extractAPAUseCase: new ExtractAPAUseCase(storageService, fileRepo, aiService),
      queryDomainDataUseCase: new QueryDomainDataUseCase(domainRepo, aiService),
      manageUsersUseCase: new ManageUsersUseCase(userRepo, authService),
      importCSVUseCase: new ImportCSVUseCase(domainRepo),
      getForecastUseCase: new GetForecastUseCase(weatherService),
    };
  }
  return container;
}
