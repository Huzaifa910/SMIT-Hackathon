import React from 'react'

function faltoCards() {
    return (
        <>
            {/* Example cards */}
            <div className={styles.cardsContainer}>
                <div className={styles.card}>
                    <h3>Total Users</h3>
                    <p>1,234</p>
                </div>

                <div className={styles.card}>
                    <h3>Revenue</h3>
                    <p>$12,300</p>
                </div>

                <div className={styles.card}>
                    <h3>Active Sessions</h3>
                    <p>87</p>
                </div>
            </div>
        </>
    )
}

export default faltoCards
