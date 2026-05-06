package org.example.tp_servlet.config;

import org.example.tp_servlet.security.TokenAuthenticationFilter;
import org.example.tp_servlet.security.TokenService;
import org.example.tp_servlet.security.UserDetailsServiceImpl;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.web.util.matcher.AntPathRequestMatcher;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder();
    }

    @Bean
    public DaoAuthenticationProvider authenticationProvider(UserDetailsServiceImpl userDetailsService,
                                                            PasswordEncoder passwordEncoder) {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider(passwordEncoder);
        provider.setUserDetailsService(userDetailsService);
        return provider;
    }

    @Bean
    public AuthenticationManager authenticationManager(DaoAuthenticationProvider authenticationProvider) {
        return authenticationProvider::authenticate;
    }

    @Bean
    public TokenAuthenticationFilter tokenAuthenticationFilter(TokenService tokenService,
                                                               UserDetailsServiceImpl userDetailsService) {
        return new TokenAuthenticationFilter(tokenService, userDetailsService);
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http, TokenAuthenticationFilter tokenAuthenticationFilter)
            throws Exception {
        http.csrf(csrf -> csrf.disable())
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(AntPathRequestMatcher.antMatcher("/api/auth/**")).permitAll()
                    .requestMatchers(new AntPathRequestMatcher("/api/projects/**", "GET")).hasAnyRole("ADMIN", "USER")
                    .requestMatchers(new AntPathRequestMatcher("/api/categories/**", "GET")).hasAnyRole("ADMIN", "USER")
                    .requestMatchers(new AntPathRequestMatcher("/api/affectations/**", "GET")).hasAnyRole("ADMIN", "USER")
                    .requestMatchers(new AntPathRequestMatcher("/api/projects/**", "POST")).hasRole("ADMIN")
                    .requestMatchers(new AntPathRequestMatcher("/api/categories/**", "POST")).hasRole("ADMIN")
                    .requestMatchers(new AntPathRequestMatcher("/api/affectations/**", "POST")).hasRole("ADMIN")
                    .requestMatchers(new AntPathRequestMatcher("/api/projects/**", "PUT")).hasRole("ADMIN")
                    .requestMatchers(new AntPathRequestMatcher("/api/categories/**", "PUT")).hasRole("ADMIN")
                    .requestMatchers(new AntPathRequestMatcher("/api/affectations/**", "PUT")).hasRole("ADMIN")
                    .requestMatchers(new AntPathRequestMatcher("/api/projects/**", "DELETE")).hasRole("ADMIN")
                    .requestMatchers(new AntPathRequestMatcher("/api/categories/**", "DELETE")).hasRole("ADMIN")
                    .requestMatchers(new AntPathRequestMatcher("/api/affectations/**", "DELETE")).hasRole("ADMIN")
                    .requestMatchers(new AntPathRequestMatcher("/api/users/**")).hasRole("ADMIN")
                        .requestMatchers(AntPathRequestMatcher.antMatcher("/api/**")).authenticated()
                        .anyRequest().permitAll()
                )
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .addFilterBefore(tokenAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
