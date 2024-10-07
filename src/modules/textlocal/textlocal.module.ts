import { HttpModule } from "@nestjs/axios";
import { Module } from "@nestjs/common";
import { TextlocalService } from "./textlocal.service";
import { TextlocalServiceMock } from "./textlocal.service.mock";
import { TextlocalConfigService } from "src/config/textlocal/config.service";
import { TextlocalConfigModule } from "src/config/textlocal/config.module";

@Module({
    imports: [
        TextlocalConfigModule,
        HttpModule.registerAsync({
            imports: [TextlocalConfigModule],
            useFactory: (config: TextlocalConfigService) => ({
                baseURL: config.baseUrl,
                headers: {
                    'Content-Type': 'application/json',
                    // Add other common headers as needed
                },
            }),
            inject: [TextlocalConfigService],
        })
    ],
    providers: [
        TextlocalService,
        TextlocalServiceMock,
        TextlocalConfigService,
    ],
    exports: [
        TextlocalService,
        TextlocalServiceMock,
    ],
})
export class TextlocalModule { }