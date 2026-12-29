import { TooManyRequestsException } from "../exceptions";
import { UserEmailLoginTrialsKey } from "../keys";
import { CashService, cashService } from "../redis";


export class LoginAttempt {

    private readonly cashService: CashService;

    constructor() {
        this.cashService = cashService;
    }

    // Check Email Block
    async checkEmailBlock({
        email,
        maxtries = 5,
    }: {
        email: string;
        maxtries?: number;
    }): Promise<void> {

        const key = UserEmailLoginTrialsKey({ email });

        const trials = Number(
            await this.cashService.get({ key }) ?? 0
        );

        if (trials >= maxtries) {

            const remainingTime = await this.cashService.ttl({
                key,
            });

            throw new TooManyRequestsException(
                `Too many login attempts. Try again after ${remainingTime} seconds.`
            );
        }
    }

    // Record Failed Attempt
    async recordFailedAttempt({
        email,
        maxtries = 5,
        blockInSecond = 300,
    }: {
        email: string;
        maxtries?: number;
        blockInSecond?: number;
    }): Promise<number> {

        const key = UserEmailLoginTrialsKey({ email });

        const currentTrials = await this.cashService.incrBY({
            key,
        });

        if (currentTrials === 1 || currentTrials === maxtries) {
            await this.cashService.expire({
                key,
                ttl: blockInSecond,
            });
        }

        return currentTrials;
    }

    // Reset Login Attempts
    async resetAttempts({
        email,
    }: {
        email: string;
    }): Promise<number> {

        return await this.cashService.del({
            key: UserEmailLoginTrialsKey({ email }),
        });
    }
}