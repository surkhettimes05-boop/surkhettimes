import React from 'react';
import { client } from '@/sanity/client';
import styles from './page.module.css';
import { jobsQuery } from '@/sanity/queries';

interface Job {
  _id: string;
  title: string;
  company: string;
  location: string;
  summary?: string;
  applyLink: string;
  sourceUrl: string;
  deadline?: string;
  verifiedBy?: string;
}

import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'रोजगारी अवसर | Job Openings | SurkhetTimes',
  description: 'सुर्खेत र कर्णाली प्रदेशमा खुलेका विभिन्न रोजगारीका अवसरहरू (Job openings in Surkhet and Karnali Province)',
  alternates: {
    canonical: "/jobs",
  },
};

export const revalidate = 60;

export default async function JobsPage() {
  let jobs: Job[] = [];
  try {
    jobs = await client.fetch<Job[]>(jobsQuery);
  } catch {
    console.warn("Could not fetch Sanity jobs. Falling back to empty array.");
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>रोजगारी अवसर</h1>
        <p className={styles.subtitle}>आधिकारिक स्रोतबाट प्रमाणित सुर्खेत र कर्णालीका खुला अवसर</p>
      </div>

      {jobs.length === 0 ? (
        <div className={styles.emptyState}>
          अहिले प्रमाणित रोजगारी सूचना उपलब्ध छैन।
        </div>
      ) : (
        <div className={styles.jobList}>
          {jobs.map((job) => (
            <div key={job._id} className={styles.jobCard}>
              <div className={styles.jobInfo}>
                <h2 className={styles.jobTitle}>{job.title}</h2>
                <div className={styles.jobMeta}>
                  <span className={styles.company}>{job.company}</span>
                  <span className={styles.location}>{job.location}</span>
                </div>
                {job.summary && (
                  <p className={styles.jobDescription}>{job.summary}</p>
                )}
                {job.deadline && <p className={styles.jobDescription}>आवेदन अन्तिम मिति: {new Date(job.deadline).toLocaleDateString('ne-NP')}</p>}
                <a href={job.sourceUrl} target="_blank" rel="noopener noreferrer">आधिकारिक स्रोत हेर्नुहोस्</a>
              </div>
              <div className={styles.applyAction}>
                <a
                  href={job.applyLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.applyButton}
                >
                  आवेदन दिनुहोस्
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
