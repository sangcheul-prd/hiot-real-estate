import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AdminContent } from '../../database/entities/admin-content.entity';
import { AdminVideo } from '../../database/entities/admin-video.entity';
import { User } from '../../database/entities/user.entity';
import { CreateAdminContentDto } from './dto/create-admin-content.dto';
import { UpdateAdminContentDto } from './dto/update-admin-content.dto';
import { UserRole } from '../../database/entities/user.entity';

@Injectable()
export class AdminContentService {
  constructor(
    @InjectRepository(AdminContent)
    private adminContentRepository: Repository<AdminContent>,
    @InjectRepository(AdminVideo)
    private adminVideoRepository: Repository<AdminVideo>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async create(createDto: CreateAdminContentDto, currentUserId: string) {
    // 권한 확인: 최고 관리자만 가능
    const currentUser = await this.userRepository
      .createQueryBuilder('user')
      .select(['user.id', 'user.role'])
      .where('user.id = :id', { id: currentUserId })
      .getOne();

    if (!currentUser || currentUser.role !== UserRole.SUPER_ADMIN) {
      throw new ForbiddenException('최고 관리자만 콘텐츠를 등록할 수 있습니다.');
    }

    // 대상 관리자 확인
    const targetUser = await this.userRepository
      .createQueryBuilder('user')
      .select(['user.id', 'user.name', 'user.email'])
      .where('user.id = :id', { id: createDto.userId })
      .getOne();

    if (!targetUser) {
      throw new NotFoundException('관리자를 찾을 수 없습니다.');
    }

    // 기존 콘텐츠 삭제
    await this.adminContentRepository.delete({ userId: createDto.userId });
    await this.adminVideoRepository.delete({ userId: createDto.userId });

    // 이미지 저장
    const images: AdminContent[] = [];
    if (createDto.images && createDto.images.length > 0) {
      for (const imageDto of createDto.images) {
        const image = this.adminContentRepository.create({
          userId: createDto.userId,
          imageUrl: imageDto.imageUrl,
          displayOrder: imageDto.displayOrder,
        });
        images.push(await this.adminContentRepository.save(image));
      }
    }

    // 유튜브 링크 저장
    let video: AdminVideo | null = null;
    if (createDto.youtubeUrl) {
      video = this.adminVideoRepository.create({
        userId: createDto.userId,
        youtubeUrl: createDto.youtubeUrl,
      });
      video = await this.adminVideoRepository.save(video);
    }

    return {
      message: '콘텐츠가 등록되었습니다.',
      images,
      video,
    };
  }

  async update(userId: string, updateDto: UpdateAdminContentDto, currentUserId: string) {
    // 권한 확인
    const currentUser = await this.userRepository
      .createQueryBuilder('user')
      .select(['user.id', 'user.role'])
      .where('user.id = :id', { id: currentUserId })
      .getOne();

    if (!currentUser || currentUser.role !== UserRole.SUPER_ADMIN) {
      throw new ForbiddenException('최고 관리자만 콘텐츠를 수정할 수 있습니다.');
    }

    // 대상 관리자 확인
    const targetUser = await this.userRepository
      .createQueryBuilder('user')
      .select(['user.id'])
      .where('user.id = :id', { id: userId })
      .getOne();

    if (!targetUser) {
      throw new NotFoundException('관리자를 찾을 수 없습니다.');
    }

    // 이미지 업데이트
    if (updateDto.images !== undefined) {
      // 기존 이미지 삭제
      await this.adminContentRepository.delete({ userId });

      // 새 이미지 저장
      if (updateDto.images.length > 0) {
        for (const imageDto of updateDto.images) {
          if (imageDto.imageUrl) {
            const image = this.adminContentRepository.create({
              userId,
              imageUrl: imageDto.imageUrl,
              displayOrder: imageDto.displayOrder || 0,
            });
            await this.adminContentRepository.save(image);
          }
        }
      }
    }

    // 유튜브 링크 업데이트
    if (updateDto.youtubeUrl !== undefined) {
      const existingVideo = await this.adminVideoRepository
        .createQueryBuilder('video')
        .select(['video.id', 'video.userId', 'video.youtubeUrl'])
        .where('video.userId = :userId', { userId })
        .getOne();

      if (updateDto.youtubeUrl) {
        if (existingVideo) {
          existingVideo.youtubeUrl = updateDto.youtubeUrl;
          await this.adminVideoRepository.save(existingVideo);
        } else {
          const video = this.adminVideoRepository.create({
            userId,
            youtubeUrl: updateDto.youtubeUrl,
          });
          await this.adminVideoRepository.save(video);
        }
      } else {
        // youtubeUrl이 빈 문자열이면 삭제
        if (existingVideo) {
          await this.adminVideoRepository.delete({ userId });
        }
      }
    }

    return {
      message: '콘텐츠가 수정되었습니다.',
    };
  }

  async findByUserId(userId: string, currentUserId: string) {
    // 권한 확인: 최고 관리자 또는 본인만 조회 가능
    const currentUser = await this.userRepository
      .createQueryBuilder('user')
      .select(['user.id', 'user.role'])
      .where('user.id = :id', { id: currentUserId })
      .getOne();

    if (!currentUser) {
      throw new ForbiddenException('인증이 필요합니다.');
    }

    // 최고 관리자가 아니고 본인이 아니면 거부
    if (currentUser.role !== UserRole.SUPER_ADMIN && currentUser.id !== userId) {
      throw new ForbiddenException('콘텐츠를 조회할 권한이 없습니다.');
    }

    // 이미지 조회
    const images = await this.adminContentRepository
      .createQueryBuilder('content')
      .select([
        'content.id',
        'content.imageUrl',
        'content.displayOrder',
        'content.createdAt',
        'content.updatedAt',
      ])
      .where('content.userId = :userId', { userId })
      .orderBy('content.displayOrder', 'ASC')
      .getMany();

    // 유튜브 링크 조회
    const video = await this.adminVideoRepository
      .createQueryBuilder('video')
      .select([
        'video.id',
        'video.youtubeUrl',
        'video.createdAt',
        'video.updatedAt',
      ])
      .where('video.userId = :userId', { userId })
      .getOne();

    return {
      images,
      video,
    };
  }

  async delete(userId: string, currentUserId: string) {
    // 권한 확인
    const currentUser = await this.userRepository
      .createQueryBuilder('user')
      .select(['user.id', 'user.role'])
      .where('user.id = :id', { id: currentUserId })
      .getOne();

    if (!currentUser || currentUser.role !== UserRole.SUPER_ADMIN) {
      throw new ForbiddenException('최고 관리자만 콘텐츠를 삭제할 수 있습니다.');
    }

    await this.adminContentRepository.delete({ userId });
    await this.adminVideoRepository.delete({ userId });

    return {
      message: '콘텐츠가 삭제되었습니다.',
    };
  }
}

