package org.example.tp_servlet.DAO;

import jakarta.persistence.EntityManager;
import jakarta.persistence.EntityManagerFactory;
import jakarta.persistence.Persistence;
import org.example.tp_servlet.model.Affectation;
import java.util.List;

public class AffectationDAO {

    private AffectationDAO() {
        // Utilitaire statique - pas d'instanciation
    }

    private static EntityManagerFactory emf;

    private static synchronized EntityManagerFactory getEmf() {
        if (emf == null) {
            emf = Persistence.createEntityManagerFactory("tp_pu");
        }
        return emf;
    }

    public static void ajouter(Affectation a) {
        EntityManager em = getEmf().createEntityManager();
        em.getTransaction().begin();
        em.persist(a);
        em.getTransaction().commit();
        em.close();
    }

    public static List<Affectation> findAll() {
        EntityManager em = getEmf().createEntityManager();
        List<Affectation> list = em.createQuery("SELECT a FROM Affectation a", Affectation.class).getResultList();
        em.close();
        return list;
    }

    public static void supprimer(int id) {
        EntityManager em = getEmf().createEntityManager();
        em.getTransaction().begin();
        Affectation a = em.find(Affectation.class, id);
        if (a != null) {
            em.remove(a);
        }
        em.getTransaction().commit();
        em.close();
    }

    public static Affectation get(int id) {
        EntityManager em = getEmf().createEntityManager();
        Affectation a = em.find(Affectation.class, id);
        em.close();
        return a;
    }

    public static void modifier(Affectation a) {
        EntityManager em = getEmf().createEntityManager();
        em.getTransaction().begin();
        em.merge(a);
        em.getTransaction().commit();
        em.close();
    }
}
