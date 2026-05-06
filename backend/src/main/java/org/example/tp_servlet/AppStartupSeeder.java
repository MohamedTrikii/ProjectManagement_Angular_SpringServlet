package org.example.tp_servlet;

import jakarta.servlet.ServletContextEvent;
import jakarta.servlet.ServletContextListener;
import jakarta.servlet.annotation.WebListener;
import org.example.tp_servlet.DAO.AffectationDAO;
import org.example.tp_servlet.DAO.CategorieDAO;
import org.example.tp_servlet.DAO.ProjetDAO;
import org.example.tp_servlet.DAO.UtilisateurDAO;
import org.example.tp_servlet.model.Affectation;
import org.example.tp_servlet.model.Categorie;
import org.example.tp_servlet.model.Projet;
import org.example.tp_servlet.model.Utilisateur;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.logging.Logger;

/**
 * Ce "seeder" est exécuté automatiquement au démarrage du serveur (ex: Tomcat/GlassFish).
 * Il s'assure qu'il y a toujours un utilisateur "admin" s'il n'y en a aucun dans la BD.
 */
@WebListener
public class AppStartupSeeder implements ServletContextListener {

    private static final Logger LOGGER = Logger.getLogger(AppStartupSeeder.class.getName());
    private static final String CATEGORY_GENERAL = "GENERAL";

    @Override
    public void contextInitialized(ServletContextEvent sce) {
        Thread seedThread = new Thread(() -> {
        LOGGER.info("Démarrage de l'application : Vérification de la base de données...");
        try {
            List<Utilisateur> users = UtilisateurDAO.findAll();

            // Seed utilisateurs
            boolean adminExists = false;
            for (Utilisateur u : users) {
                if ("admin@admin.com".equals(u.getEmail())) {
                    adminExists = true;
                    break;
                }
            }
            
            if (!adminExists) {
                LOGGER.info("Aucun administrateur par défaut trouvé, création en cours (admin@admin.com)");
                Utilisateur admin = new Utilisateur();
                admin.setNom("Administrateur");
                admin.setPrenom("Système");
                admin.setEmail("admin@admin.com");
                admin.setPassword("admin");
                admin.setRole("ADMIN");
                
                UtilisateurDAO.ajouter(admin);
                LOGGER.info("L'utilisateur administrateur (admin@admin.com / admin) a été inséré dans la base MySQL.");
            } else {
                LOGGER.info("La base de données contient déjà un administrateur.");
            }

            seedUserIfMissing(users, "Alice", "Martin", "alice@lab.com", "alice123", "USER", CATEGORY_GENERAL);
            seedUserIfMissing(users, "Youssef", "Khaldi", "youssef@lab.com", "youssef123", "USER", CATEGORY_GENERAL);
            seedUserIfMissing(users, "Manager", "Equipe", "manager@lab.com", "manager123", "ADMIN", CATEGORY_GENERAL);

            // Seed categories
            List<Categorie> categories = CategorieDAO.findAll();
            seedCategoryIfMissing(categories, "GENERAL", "Categorie generale de demonstration");
            seedCategoryIfMissing(categories, "DATA", "Projets orientes data et reporting");
            seedCategoryIfMissing(categories, "WEB", "Projets applicatifs web");

            // Seed projets
            categories = CategorieDAO.findAll();
            Map<String, Integer> categoryIds = indexCategoriesByName(categories);
            List<Projet> projects = ProjetDAO.findAll();
            seedProjectIfMissing(projects, "Portail RH", "Gestion des employes et tableaux de bord", categoryIds.getOrDefault("GENERAL", 1), "active");
            seedProjectIfMissing(projects, "DataVision", "Analyse des indicateurs metier", categoryIds.getOrDefault("DATA", 1), "completed");
            seedProjectIfMissing(projects, "HelpDesk", "Suivi des tickets de support", categoryIds.getOrDefault("WEB", 1), "pending");

            // Seed affectations
            users = UtilisateurDAO.findAll();
            projects = ProjetDAO.findAll();
            List<Affectation> affectations = AffectationDAO.findAll();

            Utilisateur alice = findUserByEmail(users, "alice@lab.com");
            Utilisateur youssef = findUserByEmail(users, "youssef@lab.com");
            Utilisateur manager = findUserByEmail(users, "manager@lab.com");

            Projet portailRh = findProjectByName(projects, "Portail RH");
            Projet dataVision = findProjectByName(projects, "DataVision");
            Projet helpDesk = findProjectByName(projects, "HelpDesk");

            if (alice != null && portailRh != null) {
                seedAffectationIfMissing(affectations, alice.getId(), portailRh.getId(), "2026-01-10", "2026-04-30");
            }
            if (youssef != null && dataVision != null) {
                seedAffectationIfMissing(affectations, youssef.getId(), dataVision.getId(), "2026-02-01", "2026-06-15");
            }
            if (manager != null && helpDesk != null) {
                seedAffectationIfMissing(affectations, manager.getId(), helpDesk.getId(), "2026-03-05", "2026-07-31");
            }

            LOGGER.info("Seed test data terminé: utilisateurs, categories, projets, affectations.");
        } catch (Exception e) {
            LOGGER.severe("[AppStartupSeeder] Impossible de contacter la base de données au démarrage.");
            LOGGER.severe("[AppStartupSeeder] Vérifiez que MySQL tourne sur localhost:3306 (XAMPP/WAMP).");
            LOGGER.severe("[AppStartupSeeder] Détail: " + e.getMessage());
        }
        });
        seedThread.setDaemon(true);
        seedThread.start();
    }

    private void seedUserIfMissing(List<Utilisateur> users, String nom, String prenom, String email,
                                   String password, String role, String category) {
        for (Utilisateur u : users) {
            if (u.getEmail() != null && u.getEmail().equalsIgnoreCase(email)) {
                return;
            }
        }

        Utilisateur user = new Utilisateur();
        user.setNom(nom);
        user.setPrenom(prenom);
        user.setEmail(email);
        user.setPassword(password);
        user.setRole(role);
        user.setCategory(category);
        UtilisateurDAO.ajouter(user);
        if (LOGGER.isLoggable(java.util.logging.Level.INFO)) {
            LOGGER.info(String.format("Utilisateur seed ajoute: %s", email));
        }
    }

    private void seedCategoryIfMissing(List<Categorie> categories, String nom, String description) {
        for (Categorie c : categories) {
            if (c.getNom() != null && c.getNom().equalsIgnoreCase(nom)) {
                return;
            }
        }

        Categorie c = new Categorie();
        c.setNom(nom);
        c.setDescription(description);
        CategorieDAO.ajouter(c);
        LOGGER.info(String.format("Categorie seed ajoutee: %s", nom));
    }

    private void seedProjectIfMissing(List<Projet> projects, String nom, String description, int categorieId, String status) {
        for (Projet p : projects) {
            if (p.getNom() != null && p.getNom().equalsIgnoreCase(nom)) {
                return;
            }
        }

        Projet p = new Projet();
        p.setNom(nom);
        p.setDescription(description);
        p.setCategorieId(categorieId);
        p.setStatus(status);
        ProjetDAO.ajouter(p);
        LOGGER.info(String.format("Projet seed ajoute: %s", nom));
    }

    private void seedAffectationIfMissing(List<Affectation> affectations, int utilisateurId, int projetId,
                                          String dateDebut, String dateFin) {
        for (Affectation a : affectations) {
            boolean sameUser = a.getUtilisateurId() == utilisateurId;
            boolean sameProject = a.getProjetId() == projetId;
            boolean sameStart = dateDebut.equals(a.getDateDebut());
            if (sameUser && sameProject && sameStart) {
                return;
            }
        }

        Affectation a = new Affectation();
        a.setUtilisateurId(utilisateurId);
        a.setProjetId(projetId);
        a.setDateDebut(dateDebut);
        a.setDateFin(dateFin);
        AffectationDAO.ajouter(a);
        LOGGER.info(String.format("Affectation seed ajoutee: user=%d projet=%d", utilisateurId, projetId));
    }

    private Map<String, Integer> indexCategoriesByName(List<Categorie> categories) {
        Map<String, Integer> map = new HashMap<>();
        for (Categorie c : categories) {
            if (c.getNom() != null) {
                map.put(c.getNom().toUpperCase(), c.getId());
            }
        }
        return map;
    }

    private Utilisateur findUserByEmail(List<Utilisateur> users, String email) {
        for (Utilisateur u : users) {
            if (u.getEmail() != null && u.getEmail().equalsIgnoreCase(email)) {
                return u;
            }
        }
        return null;
    }

    private Projet findProjectByName(List<Projet> projects, String nom) {
        for (Projet p : projects) {
            if (p.getNom() != null && p.getNom().equalsIgnoreCase(nom)) {
                return p;
            }
        }
        return null;
    }

    @Override
    public void contextDestroyed(ServletContextEvent sce) {
        // Optionnel : fermer la connexion EntityManagerFactory à l'arrêt du serveur
    }
}
