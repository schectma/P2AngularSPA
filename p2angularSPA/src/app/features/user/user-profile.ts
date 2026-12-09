import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core'
import { AuthService } from '../../features/auth/services/auth.service';
import { UserService } from './services/user.service';
import type { UserProfile } from './models/user-profile.model';

@Component({
    selector: 'app-user-profile',
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './user-profile.html',
    styleUrl: '../../app.css'
})
export class UserProfilePage implements OnInit{
    private readonly authService = inject(AuthService);
    private readonly userService = inject(UserService);
    
    readonly profile = signal<UserProfile | null>(null);
    readonly loading = signal(false);
    readonly errorMessage = signal('');

    ngOnInit(): void {
        this.loadProfile();
    }

    loadProfile(): void{
        const signedInUser = this.authService.currentUser();
        if(!signedInUser){
            this.errorMessage.set('You must sign in to view a profile.');
            return;
        }

        this.loading.set(true);
        this.errorMessage.set('');
        this.profile.set(null);

        this.userService.getProfile(signedInUser.id).subscribe({
            next: (profile) => {
                if(profile === null) {
                    this.errorMessage.set('No profile was found for this user.');
                }
                this.profile.set(profile);
            },
            error: () => {
                this.errorMessage.set('Something went wrong while retrieving the profile.');
            },
            complete: () => {
                this.loading.set(false);
            },
        });
    }
}