import { IsString, Length } from "class-validator";

export class CreateThreadDto {
  @IsString()
  @Length(1, 100)
  title: string;
}
