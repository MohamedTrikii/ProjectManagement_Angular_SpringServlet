package org.example.tp_servlet.DAO;

import jakarta.persistence.EntityManager;
import jakarta.persistence.EntityManagerFactory;
import jakarta.persistence.Persistence;
import org.example.tp_servlet.model.Categorie;
import java.util.List;

public class CategorieDAO {

    private CategorieDAO() {
        // Utilitaire statique - pas d'instanciation
    }

    private static EntityManagerFactory emf;

    private static synchronized EntityManagerFactory getEmf() {
        if (emf == null) {
            emf = Persistence.createEntityManagerFactory("tp_pu");
        }
        return emf;
    }

    public static void ajouter(Categorie c) {
        EntityManager em = getEmf().createEntityManager();
        em.getTransaction().begin();
        em.persist(c);
        em.getTransaction().commit();
        em.close();
    }

    public static List<Categorie> findAll() {
        EntityManager em = getEmf().createEntityManager();
        List<Categorie> list = em.createQuery("SELECT c FROM Categorie c", Categorie.class).getResultList();
        em.close();
        return list;
    }

    public static void supprimer(int id) {
        EntityManager em = getEmf().createEntityManager();
        em.getTransaction().begin();
        Categorie c = em.find(Categorie.class, id);
        if (c != null) {
            em.remove(c);
        }
        em.getTransaction().commit();
        em.close();
    }

    public static Categorie get(int id) {
        EntityManager em = getEmf().createEntityManager();
        Categorie c = em.find(Categorie.class, id);
        em.close();
        return c;
    }

    public static void modifier(Categorie c) {
        EntityManager em = getEmf().createEntityManager();
        em.getTransaction().begin();
        em.merge(c);
        em.getTransaction().commit();
        em.close();
    }
}
