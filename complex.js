<script>
        // Application State
        const state = {
            users: [],
            currentPage: 'home'
        };

        // Load users from memory (using a simple variable instead of localStorage)
        const userStorage = [];

        function loadUsers() {
            state.users = [...userStorage];
        }

        function saveUsers() {
            userStorage.length = 0;
            userStorage.push(...state.users);
        }

        loadUsers();

        // Router
        const router = {
            init() {
                const links = document.querySelectorAll('.nav-link');
                links.forEach(link => {
                    link.addEventListener('click', (e) => {
                        e.preventDefault();
                        const page = link.getAttribute('href').substring(1);
                        this.navigateTo(page);
                    });
                });

                window.addEventListener('hashchange', () => {
                    const page = window.location.hash.substring(1) || 'home';
                    this.navigateTo(page, false);
                });

                const initialPage = window.location.hash.substring(1) || 'home';
                this.navigateTo(initialPage, false);
            },

            navigateTo(page, updateHash = true) {
                document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
                document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
                
                const pageElement = document.getElementById(page);
                const linkElement = document.querySelector(`[href="#${page}"]`);
                
                if (pageElement) {
                    pageElement.classList.add('active');
                    if (linkElement) linkElement.classList.add('active');
                    state.currentPage = page;
                    
                    if (updateHash) {
                        window.location.hash = page;
                    }

                    if (page === 'home') updateDashboard();
                    if (page === 'users') renderUsers();
                }
            }
        };

        // Form Validation
        const validation = {
            validateFullName(name) {
                if (!name.trim()) return 'Full name is required';
                if (name.length < 2) return 'Name must be at least 2 characters';
                if (!/^[a-zA-Z\s]+$/.test(name)) return 'Name can only contain letters and spaces';
                return null;
            },

            validateEmail(email) {
                if (!email.trim()) return 'Email is required';
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(email)) return 'Please enter a valid email address';
                return null;
            },

            validatePhone(phone) {
                if (!phone.trim()) return 'Phone number is required';
                const phoneRegex = /^[\d\s\-\+\(\)]+$/;
                if (!phoneRegex.test(phone)) return 'Please enter a valid phone number';
                if (phone.replace(/\D/g, '').length < 10) return 'Phone number must be at least 10 digits';
                return null;
            },

            validatePassword(password) {
                if (!password) return 'Password is required';
                const reqs = this.checkPasswordRequirements(password);
                if (!reqs.length) return 'Password must be at least 8 characters';
                if (!reqs.upper) return 'Password must contain an uppercase letter';
                if (!reqs.lower) return 'Password must contain a lowercase letter';
                if (!reqs.number) return 'Password must contain a number';
                if (!reqs.special) return 'Password must contain a special character';
                return null;
            },

            checkPasswordRequirements(password) {
                return {
                    length: password.length >= 8,
                    upper: /[A-Z]/.test(password),
                    lower: /[a-z]/.test(password),
                    number: /[0-9]/.test(password),
                    special: /[!@#$%^&*]/.test(password)
                };
            },

            getPasswordStrength(password) {
                let strength = 0;
                const reqs = this.checkPasswordRequirements(password);
                
                if (reqs.length) strength++;
                if (reqs.upper) strength++;
                if (reqs.lower) strength++;
                if (reqs.number) strength++;
                if (reqs.special) strength++;
                if (password.length >= 12) strength++;
                
                return strength;
            },

            validateAge(age) {
                if (!age) return 'Age is required';
                const ageNum = parseInt(age);
                if (isNaN(ageNum)) return 'Age must be a number';
                if (ageNum < 18) return 'You must be at least 18 years old';
                if (ageNum > 120) return 'Please enter a valid age';
                return null;
            }
        };

        // Form Setup
        const form = document.getElementById('registrationForm');
        const fullNameInput = document.getElementById('fullName');
        const emailInput = document.getElementById('email');
        const phoneInput = document.getElementById('phone');
        const passwordInput = document.getElementById('password');
        const confirmPasswordInput = document.getElementById('confirmPassword');
        const ageInput = document.getElementById('age');
        const countryInput = document.getElementById('country');
        const bioInput = document.getElementById('bio');

        // Real-time validation
        fullNameInput.addEventListener('blur', () => {
            const error = validation.validateFullName(fullNameInput.value);
            showFieldError('fullName', error);
        });

        emailInput.addEventListener('blur', () => {
            const error = validation.validateEmail(emailInput.value);
            showFieldError('email', error);
        });

        phoneInput.addEventListener('blur', () => {
            const error = validation.validatePhone(phoneInput.value);
            showFieldError('phone', error);
        });

        passwordInput.addEventListener('input', () => {
            updatePasswordStrength();
        });

        passwordInput.addEventListener('blur', () => {
            const error = validation.validatePassword(passwordInput.value);
            showFieldError('password', error);
        });

        confirmPasswordInput.addEventListener('blur', () => {
            if (confirmPasswordInput.value !== passwordInput.value) {
                showFieldError('confirmPassword', 'Passwords do not match');
            } else {
                showFieldError('confirmPassword', null);
            }
        });

        ageInput.addEventListener('blur', () => {
            const error = validation.validateAge(ageInput.value);
            showFieldError('age', error);
        });

        countryInput.addEventListener('change', () => {
            if (!countryInput.value) {
                showFieldError('country', 'Please select a country');
            } else {
                showFieldError('country', null);
            }
        });

        bioInput.addEventListener('input', () => {
            document.getElementById('bioCount').textContent = bioInput.value.length;
        });

        function showFieldError(fieldName, errorMsg) {
            const input = document.getElementById(fieldName);
            const errorDiv = document.getElementById(fieldName + 'Error');
            
            if (errorMsg) {
                input.classList.add('error');
                input.classList.remove('success');
                errorDiv.textContent = errorMsg;
                errorDiv.classList.add('show');
            } else {
                input.classList.remove('error');
                input.classList.add('success');
                errorDiv.classList.remove('show');
            }
        }

        function updatePasswordStrength() {
            const password = passwordInput.value;
            const strengthBar = document.querySelector('.password-strength-bar');
            const strengthText = document.getElementById('strengthText');
            const strengthContainer = document.getElementById('passwordStrength');
            const reqs = validation.checkPasswordRequirements(password);

            // Update requirements
            document.getElementById('req-length').className = reqs.length ? 'met' : 'unmet';
            document.getElementById('req-upper').className = reqs.upper ? 'met' : 'unmet';
            document.getElementById('req-lower').className = reqs.lower ? 'met' : 'unmet';
            document.getElementById('req-number').className = reqs.number ? 'met' : 'unmet';
            document.getElementById('req-special').className = reqs.special ? 'met' : 'unmet';

            if (password.length === 0) {
                strengthContainer.classList.remove('show');
                strengthText.textContent = '';
                return;
            }

            strengthContainer.classList.add('show');
            const strength = validation.getPasswordStrength(password);
            
            let color, text, width;
            if (strength <= 2) {
                color = '#e74c3c';
                text = 'Weak';
                width = '33%';
            } else if (strength <= 4) {
                color = '#f39c12';
                text = 'Medium';
                width = '66%';
            } else {
                color = '#27ae60';
                text = 'Strong';
                width = '100%';
            }

            strengthBar.style.width = width;
            strengthBar.style.backgroundColor = color;
            strengthText.textContent = text;
            strengthText.style.color = color;
        }

        // Form submission
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const formData = {
                fullName: fullNameInput.value,
                email: emailInput.value,
                phone: phoneInput.value,
                password: passwordInput.value,
                confirmPassword: confirmPasswordInput.value,
                age: ageInput.value,
                country: countryInput.value,
                bio: bioInput.value
            };

            // Validate all fields
            const errors = [];
            
            const nameError = validation.validateFullName(formData.fullName);
            if (nameError) { errors.push(nameError); showFieldError('fullName', nameError); }
            
            const emailError = validation.validateEmail(formData.email);
            if (emailError) { errors.push(emailError); showFieldError('email', emailError); }
            
            const phoneError = validation.validatePhone(formData.phone);
            if (phoneError) { errors.push(phoneError); showFieldError('phone', phoneError); }
            
            const passwordError = validation.validatePassword(formData.password);
            if (passwordError) { errors.push(passwordError); showFieldError('password', passwordError); }
            
            if (formData.password !== formData.confirmPassword) {
                errors.push('Passwords do not match');
                showFieldError('confirmPassword', 'Passwords do not match');
            }
            
            const ageError = validation.validateAge(formData.age);
            if (ageError) { errors.push(ageError); showFieldError('age', ageError); }
            
            if (!formData.country) {
                errors.push('Country is required');
                showFieldError('country', 'Please select a country');
            }

            if (errors.length > 0) {
                return;
            }

            // Save user
            const user = {
                id: Date.now(),
                fullName: formData.fullName,
                email: formData.email,
                phone: formData.phone,
                age: formData.age,
                country: formData.country,
                bio: formData.bio,
                registeredAt: new Date().toISOString()
            };

            state.users.push(user);
            saveUsers();

            // Reset form
            form.reset();
            document.querySelectorAll('input, select, textarea').forEach(el => {
                el.classList.remove('success', 'error');
            });
            document.getElementById('bioCount').textContent = '0';
            document.getElementById('passwordStrength').classList.remove('show');
            document.getElementById('strengthText').textContent = '';

            // Navigate to users page
            alert('Registration successful!');
            router.navigateTo('users');
        });

        // Render users
        function renderUsers() {
            const container = document.getElementById('userListContainer');
            
            if (state.users.length === 0) {
                container.innerHTML = `
                    <div class="empty-state">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                            <circle cx="9" cy="7" r="4"/>
                            <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                            <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                        </svg>
                        <h3>No users registered yet</h3>
                        <p>Be the first to register!</p>
                    </div>
                `;
                return;
            }

            const userCards = state.users.map(user => `
                <div class="user-card">
                    <h3>${user.fullName}</h3>
                    <p><strong>Email:</strong> ${user.email}</p>
                    <p><strong>Phone:</strong> ${user.phone}</p>
                    <p><strong>Age:</strong> ${user.age} years</p>
                    <p><strong>Country:</strong> ${user.country}</p>
                    ${user.bio ? `<p><strong>Bio:</strong> ${user.bio}</p>` : ''}
                    <p style="font-size: 12px; color: #999; margin-top: 10px;">
                        Registered: ${new Date(user.registeredAt).toLocaleString()}
                    </p>
                    <button onclick="deleteUser(${user.id})">Delete User</button>
                </div>
            `).join('');

            container.innerHTML = `<ul class="user-list">${userCards}</ul>`;
        }

        // Delete user
        window.deleteUser = function(id) {
            if (confirm('Are you sure you want to delete this user?')) {
                state.users = state.users.filter(u => u.id !== id);
                saveUsers();
                renderUsers();
                updateDashboard();
            }
        };

        // Update dashboard
        function updateDashboard() {
            document.getElementById('totalUsers').textContent = state.users.length;
            
            const oneWeekAgo = new Date();
            oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
            const recentUsers = state.users.filter(u => new Date(u.registeredAt) > oneWeekAgo);
            document.getElementById('recentUsers').textContent = recentUsers.length;
        }

        // Initialize
        router.init();
        updateDashboard();
    </script>