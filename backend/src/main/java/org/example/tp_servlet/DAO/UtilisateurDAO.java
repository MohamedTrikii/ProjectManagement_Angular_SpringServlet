package org.example.tp_servlet.DAO;

import jakarta.persistence.EntityManager;
import jakarta.persistence.EntityManagerFactory;
import jakarta.persistence.Persistence;
import org.example.tp_servlet.model.Utilisateur;
import java.util.List;

public class UtilisateurDAO {

    private UtilisateurDAO() {
        // Utilitaire statique - pas d'instanciation
    }

    private static EntityManagerFactory emf;

    private static synchronized EntityManagerFactory getEmf() {
        if (emf == null) {
            emf = Persistence.createEntityManagerFactory("tp_pu");
        }
        return emf;
    }

    public static void ajouter(Utilisateur u) {
        EntityManager em = getEmf().createEntityManager();
        em.getTransaction().begin();
        em.persist(u);
        em.getTransaction().commit();
        em.close();
    }

    public static List<Utilisateur> findAll() {
        EntityManager em = getEmf().createEntityManager();
        List<Utilisateur> list = em.createQuery("SELECT u FROM Utilisateur u", Utilisateur.class).getResultList();
        em.close();
        return list;
    }

    public static void supprimer(int id) {
        EntityManager em = getEmf().createEntityManager();
        em.getTransaction().begin();
        Utilisateur u = em.find(Utilisateur.class, id);
        if (u != null) {
            em.remove(u);
        }
        em.getTransaction().commit();
        em.close();
    }

    public static Utilisateur get(int id) {
        EntityManager em = getEmf().createEntityManager();
        Utilisateur u = em.find(Utilisateur.class, id);
        em.close();
        return u;
    }
    
    public static void modifier(Utilisateur u) {
        EntityManager em = getEmf().createEntityManager();
        em.getTransaction().begin();
        em.merge(u);
        em.getTransaction().commit();
        em.close();
    }
}
