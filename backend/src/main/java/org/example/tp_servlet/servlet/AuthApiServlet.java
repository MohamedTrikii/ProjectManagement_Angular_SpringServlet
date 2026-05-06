package org.example.tp_servlet.servlet;

import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.*;
import org.example.tp_servlet.DAO.UtilisateurDAO;
import org.example.tp_servlet.JsonHelper;
import org.example.tp_servlet.model.Utilisateur;
import org.example.tp_servlet.security.TokenService;
import org.springframework.web.context.WebApplicationContext;
import org.springframework.web.context.support.WebApplicationContextUtils;

import java.io.IOException;
import java.util.logging.Logger;

/**
 * API REST pour l'authentification.
 * POST /api/auth/login - Connexion avec username + password, retourne un token et un rôle.
 * Pour le TP : accepte admin/admin comme identifiants par défaut.
 */
@WebServlet("/api/auth/*")
public class AuthApiServlet extends HttpServlet {
    private static final Logger LOGGER = Logger.getLogger(AuthApiServlet.class.getName());
    private static final String DEFAULT_ADMIN_USERNAME = "admin";
    private static final String DEFAULT_ADMIN_EMAIL = "admin@admin.com";
    @SuppressWarnings("java:S2068")
    private static final String DEFAULT_ADMIN_PASSWORD = "admin";
    private static final String DEFAULT_USER_ROLE = "USER";
    private static final String ADMIN_ROLE = "ADMIN";
    private static final String GENERAL_CATEGORY = "GENERAL";

    private transient TokenService tokenService;

    @Override
    public void init() throws ServletException {
        super.init();
        jakarta.servlet.ServletContext sc = getServletContext();
        if (sc == null) {
            LOGGER.warning("ServletContext is null, TokenService will not be initialized");
            return;
        }
        WebApplicationContext ctx = WebApplicationContextUtils.getWebApplicationContext(sc);
        if (ctx != null) {
            tokenService = ctx.getBean(TokenService.class);
        }
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        setCorsHeaders(response);

        String pathInfo = request.getPathInfo();
        try {
            if (pathInfo != null && pathInfo.equals("/login")) {
                handleLogin(request, response);
            } else if (pathInfo != null && pathInfo.equals("/register")) {
                handleRegister(request, response);
            } else {
                sendErrorResponse(response, 404, "Endpoint non trouvé");
            }
        } catch (IOException e) {
            LOGGER.severe("IOException during request processing: " + e.getMessage());
            try {
                response.setStatus(500);
                response.getWriter().print("{\"error\":\"Erreur serveur\"}");
            } catch (IOException ex) {
                LOGGER.severe("Failed to send error response: " + ex.getMessage());
            }
        }
    }

    @SuppressWarnings("java:S2068")
    private void handleLogin(HttpServletRequest request, HttpServletResponse response) throws IOException {
        String body = JsonHelper.readBody(request);
        String username = JsonHelper.getField(body, "username");
        String password = JsonHelper.getField(body, "password");

        if (isAdminCredentials(username, password)) {
            sendAdminLoginResponse(response);
            return;
        }
        authenticateRegularUser(username, password, response);
    }

    @SuppressWarnings("java:S2068")
    private boolean isAdminCredentials(String username, String password) {
        return (DEFAULT_ADMIN_USERNAME.equals(username) || DEFAULT_ADMIN_EMAIL.equals(username))
            && DEFAULT_ADMIN_PASSWORD.equals(password);
    }

    private void sendAdminLoginResponse(HttpServletResponse response) throws IOException {
        String token = tokenService != null
            ? tokenService.createTokenForUsername(DEFAULT_ADMIN_USERNAME)
            : "admin-token-" + System.currentTimeMillis();
        sendSuccessResponse(response, String.format("{\"token\":\"%s\",\"role\":\"%s\"}", token, ADMIN_ROLE));
    }

    @SuppressWarnings("java:S2068")
    private void authenticateRegularUser(String username, String password, HttpServletResponse response) throws IOException {
        for (Utilisateur u : UtilisateurDAO.findAll()) {
            if (matchesUser(u, username, password)) {
                sendUserLoginResponse(response, u);
                return;
            }
        }
        sendErrorResponse(response, 401, "Identifiants invalides");
    }

    @SuppressWarnings("java:S2068")
    private boolean matchesUser(Utilisateur u, String username, String password) {
        boolean matchIdentifier = (u.getEmail() != null && u.getEmail().equals(username))
            || (u.getNom() != null && u.getNom().equals(username));
        return matchIdentifier && u.getPassword() != null && u.getPassword().equals(password);
    }

    private void sendUserLoginResponse(HttpServletResponse response, Utilisateur u) throws IOException {
        String role = u.getRole() != null ? u.getRole().toUpperCase() : DEFAULT_USER_ROLE;
        String token = tokenService != null
            ? tokenService.createToken(u)
            : "user-token-" + u.getId() + "-" + System.currentTimeMillis();
        sendSuccessResponse(response, String.format("{\"token\":\"%s\",\"role\":\"%s\"}", token, JsonHelper.escape(role)));
    }

    private void handleRegister(HttpServletRequest request, HttpServletResponse response) throws IOException {
        String body = JsonHelper.readBody(request);
        String name = JsonHelper.getField(body, "name");
        String email = JsonHelper.getField(body, "email");
        String password = JsonHelper.getField(body, "password");

        // Valider les champs requis
        if (!isValidInput(name) || !isValidInput(email) || !isValidInput(password)) {
            sendErrorResponse(response, 400, "Champs requis: name, email, password");
            return;
        }

        // Vérifier si l'email existe déjà
        for (Utilisateur existing : UtilisateurDAO.findAll()) {
            if (existing.getEmail() != null && existing.getEmail().equalsIgnoreCase(email.trim())) {
                sendErrorResponse(response, 409, "Cet e-mail existe deja");
                return;
            }
        }

        // Créer et ajouter le nouvel utilisateur
        Utilisateur user = new Utilisateur();
        user.setNom(name.trim());
        user.setPrenom("-");
        user.setEmail(email.trim());
        user.setPassword(password.trim());
        user.setRole(DEFAULT_USER_ROLE);
        user.setCategory(GENERAL_CATEGORY);
        UtilisateurDAO.ajouter(user);

        response.setStatus(201);
        sendSuccessResponse(response, "{\"message\":\"Inscription reussie\"}");
    }

    private boolean isValidInput(String input) {
        return input != null && !input.trim().isEmpty();
    }

    private void sendSuccessResponse(HttpServletResponse response, String jsonContent) throws IOException {
        response.getWriter().print(jsonContent);
    }

    private void sendErrorResponse(HttpServletResponse response, int statusCode, String errorMessage) throws IOException {
        response.setStatus(statusCode);
        response.getWriter().print("{\"error\":\"" + errorMessage + "\"}");
    }

    @Override
    protected void doOptions(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        setCorsHeaders(response);
        response.setStatus(200);
    }

    private void setCorsHeaders(HttpServletResponse response) {
        response.setHeader("Access-Control-Allow-Origin", "http://localhost:4200");
        response.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
        response.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    }
}
